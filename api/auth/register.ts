import { createClient } from '@supabase/supabase-js';

interface RegisterBody {
  username?: unknown;
  password?: unknown;
  displayName?: unknown;
}

const USERNAME_RE = /^[a-zA-Z0-9._-]+$/;
const SYNTHETIC_DOMAIN = 'sakutenang.app';

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function getEnv(name: string): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name]?.trim() ?? '';
}

export async function POST(request: Request): Promise<Response> {
  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return json({ error: 'Payload JSON tidak valid.' }, 400);
  }

  const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
  const cleanUser = rawUsername.toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const rawDisplayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
  const safeName = (rawDisplayName || rawUsername).slice(0, 60);

  if (!cleanUser || cleanUser.length < 3 || cleanUser.length > 32) {
    return json({ error: 'ID Login harus terdiri dari 3–32 karakter.' }, 400);
  }
  if (!USERNAME_RE.test(cleanUser)) {
    return json(
      { error: 'ID Login hanya boleh berisi huruf, angka, titik, garis bawah, atau strip (tanpa spasi).' },
      400,
    );
  }
  if (password.length < 6 || password.length > 128) {
    return json({ error: 'Password minimal 6 karakter.' }, 400);
  }

  const supabaseUrl = getEnv('SUPABASE_URL') || getEnv('VITE_SUPABASE_URL');
  const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('SUPABASE_SECRET_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      {
        code: 'MISSING_ADMIN_CONFIG',
        error:
          'Server pendaftaran ID Login belum lengkap. Tambahkan SUPABASE_SERVICE_ROLE_KEY (tanpa awalan VITE_) di Vercel → Settings → Environment Variables, lalu Redeploy.',
      },
      503,
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Check duplicate username in profiles first for a clean 409 response.
  const { data: existingProfile, error: lookupError } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('username', cleanUser)
    .limit(1);

  if (!lookupError && existingProfile && existingProfile.length > 0) {
    return json(
      { error: 'ID login sudah terdaftar. Silakan gunakan tab Masuk atau pilih ID lain.' },
      409,
    );
  }

  const email = `${cleanUser}@${SYNTHETIC_DOMAIN}`;

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      username: cleanUser,
      display_name: safeName,
    },
  });

  if (createError) {
    const msg = createError.message.toLowerCase();
    if (msg.includes('already') || msg.includes('exists') || msg.includes('duplicate')) {
      return json(
        { error: 'ID login sudah terdaftar. Silakan gunakan tab Masuk atau pilih ID lain.' },
        409,
      );
    }
    if (msg.includes('invalid') && msg.includes('email')) {
      return json(
        {
          code: 'EMAIL_DOMAIN_REJECTED',
          error: `Supabase menolak domain internal "${SYNTHETIC_DOMAIN}" bahkan melalui Admin API: ${createError.message}`,
        },
        400,
      );
    }
    return json({ error: createError.message || 'Gagal membuat akun di Supabase.' }, 400);
  }

  if (!created.user) {
    return json({ error: 'Gagal membuat akun di Supabase.' }, 500);
  }

  const { error: profileError } = await supabaseAdmin.from('profiles').upsert({
    id: created.user.id,
    username: cleanUser,
    display_name: safeName,
  });

  if (profileError) {
    // Non-fatal: client also refreshes/seeds after signInWithPassword.
    console.error('Failed to upsert profile during registration:', profileError.message);
  }

  return json(
    {
      id: created.user.id,
      username: cleanUser,
      displayName: safeName,
    },
    201,
  );
}
