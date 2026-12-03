import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/lib/supabase/server';
import { normalizeUsername, validateUsername } from '@/lib/validation';
import { DEFAULT_APPEARANCE } from '@/lib/themes';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, password, username, displayName } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    if (action === 'signup') {
      if (String(password).length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
      }

      const cleanHandle = normalizeUsername(username || cleanEmail.split('@')[0]);
      const check = validateUsername(cleanHandle);
      if (!check.valid) {
        return NextResponse.json({ error: check.error || 'Invalid username.' }, { status: 400 });
      }

      // Check handle availability
      const { data: existingHandle } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .ilike('username', cleanHandle)
        .maybeSingle();

      if (existingHandle) {
        return NextResponse.json(
          { error: `The handle "@${cleanHandle}" is already taken. Please choose another username.` },
          { status: 409 }
        );
      }

      const name = (displayName && String(displayName).trim()) || cleanHandle.charAt(0).toUpperCase() + cleanHandle.slice(1);

      // Create Supabase Auth user (auto-confirmed for instant onboarding)
      const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.createUser({
        email: cleanEmail,
        password: String(password),
        email_confirm: true,
        user_metadata: { username: cleanHandle, display_name: name },
      });

      if (authErr || !authData?.user) {
        const msg = authErr?.message?.toLowerCase().includes('already')
          ? `An account with email "${email}" already exists. Please sign in instead.`
          : authErr?.message || 'Unable to create account.';
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      const userId = authData.user.id;
      const now = new Date().toISOString();

      // Create profile row
      const { data: profileRow, error: profErr } = await supabaseAdmin
        .from('profiles')
        .insert({
          user_id: userId,
          username: cleanHandle,
          display_name: name,
          headline: 'Digital Creator & Builder',
          bio: 'Welcome to my Webloom! Explore my latest projects, creations, and links below.',
          email: cleanEmail,
          verified: false,
          is_published: true,
          seo_indexing: true,
        })
        .select()
        .single();

      if (profErr || !profileRow) {
        return NextResponse.json({ error: profErr?.message || 'Failed to initialize profile.' }, { status: 500 });
      }

      // Create starter link & appearance
      const { data: linkRows } = await supabaseAdmin
        .from('links')
        .insert({
          profile_id: profileRow.id,
          title: 'My Latest Project',
          description: 'Explore my featured work and updates',
          url: `https://webloom.site/${cleanHandle}`,
          type: 'url',
          is_active: true,
          sort_order: 0,
          click_count: 0,
          open_in_new_tab: true,
        })
        .select();

      const { data: appRow } = await supabaseAdmin
        .from('appearance_settings')
        .insert({
          profile_id: profileRow.id,
          theme: DEFAULT_APPEARANCE.theme,
          background_type: DEFAULT_APPEARANCE.backgroundType,
          background_color: DEFAULT_APPEARANCE.backgroundColor,
          background_gradient: DEFAULT_APPEARANCE.backgroundGradient,
          primary_color: DEFAULT_APPEARANCE.primaryColor,
          secondary_color: DEFAULT_APPEARANCE.secondaryColor,
          text_color: DEFAULT_APPEARANCE.textColor,
          card_color: DEFAULT_APPEARANCE.cardColor,
          card_text_color: DEFAULT_APPEARANCE.cardTextColor,
          button_style: DEFAULT_APPEARANCE.buttonStyle,
          button_radius: DEFAULT_APPEARANCE.buttonRadius,
          font: DEFAULT_APPEARANCE.font,
          layout: DEFAULT_APPEARANCE.layout,
          card_style: DEFAULT_APPEARANCE.cardStyle,
          animation: DEFAULT_APPEARANCE.animation,
        })
        .select()
        .single();

      return NextResponse.json({
        user: {
          id: userId,
          email: cleanEmail,
          name,
          username: cleanHandle,
          createdAt: now,
          updatedAt: now,
        },
        profile: {
          id: profileRow.id,
          userId,
          username: profileRow.username,
          displayName: profileRow.display_name,
          headline: profileRow.headline,
          bio: profileRow.bio,
          email: profileRow.email,
          verified: profileRow.verified,
          isPublished: profileRow.is_published,
          seoIndexing: profileRow.seo_indexing,
          createdAt: profileRow.created_at,
          updatedAt: profileRow.updated_at,
        },
        links: (linkRows || []).map((l: any) => ({
          id: l.id,
          profileId: l.profile_id,
          title: l.title,
          description: l.description,
          url: l.url,
          type: l.type,
          isActive: l.is_active,
          sortOrder: l.sort_order,
          clickCount: l.click_count,
          openInNewTab: l.open_in_new_tab,
          createdAt: l.created_at,
          updatedAt: l.updated_at,
        })),
        appearance: appRow
          ? {
              ...DEFAULT_APPEARANCE,
              id: appRow.id,
              profileId: appRow.profile_id,
              theme: appRow.theme,
              layout: appRow.layout,
            }
          : { ...DEFAULT_APPEARANCE, profileId: profileRow.id },
      });
    }

    if (action === 'login') {
      const authClient = createClient(supabaseUrl, supabasePublishableKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: signInData, error: signInErr } = await authClient.auth.signInWithPassword({
        email: cleanEmail,
        password: String(password),
      });

      if (signInErr || !signInData?.user) {
        return NextResponse.json(
          { error: `No account found or incorrect password for "${email}". Please check your credentials or register.` },
          { status: 401 }
        );
      }

      const authUser = signInData.user;
      const { data: profileRow } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (!profileRow) {
        return NextResponse.json({ error: 'Profile not found for this account.' }, { status: 404 });
      }

      const [{ data: linkRows }, { data: socialRows }, { data: projectRows }, { data: appRow }] = await Promise.all([
        supabaseAdmin.from('links').select('*').eq('profile_id', profileRow.id).order('sort_order', { ascending: true }),
        supabaseAdmin.from('social_links').select('*').eq('profile_id', profileRow.id).order('sort_order', { ascending: true }),
        supabaseAdmin.from('projects').select('*').eq('profile_id', profileRow.id).order('sort_order', { ascending: true }),
        supabaseAdmin.from('appearance_settings').select('*').eq('profile_id', profileRow.id).maybeSingle(),
      ]);

      return NextResponse.json({
        user: {
          id: authUser.id,
          email: cleanEmail,
          name: profileRow.display_name,
          username: profileRow.username,
          createdAt: authUser.created_at,
          updatedAt: profileRow.updated_at,
        },
        profile: {
          id: profileRow.id,
          userId: authUser.id,
          username: profileRow.username,
          displayName: profileRow.display_name,
          headline: profileRow.headline,
          bio: profileRow.bio,
          avatar: profileRow.avatar,
          coverImage: profileRow.cover_image,
          location: profileRow.location,
          website: profileRow.website,
          email: profileRow.email,
          phone: profileRow.phone,
          verified: profileRow.verified,
          isPublished: profileRow.is_published,
          seoIndexing: profileRow.seo_indexing,
          customDomain: profileRow.custom_domain,
          createdAt: profileRow.created_at,
          updatedAt: profileRow.updated_at,
        },
        links: (linkRows || []).map((l: any) => ({
          id: l.id,
          profileId: l.profile_id,
          title: l.title,
          description: l.description,
          url: l.url,
          icon: l.icon,
          thumbnail: l.thumbnail,
          type: l.type,
          isActive: l.is_active,
          sortOrder: l.sort_order,
          clickCount: l.click_count,
          openInNewTab: l.open_in_new_tab,
          metadata: l.metadata,
          createdAt: l.created_at,
          updatedAt: l.updated_at,
        })),
        socialLinks: (socialRows || []).map((s: any) => ({
          id: s.id,
          profileId: s.profile_id,
          platform: s.platform,
          url: s.url,
          sortOrder: s.sort_order,
        })),
        projects: (projectRows || []).map((p: any) => ({
          id: p.id,
          profileId: p.profile_id,
          title: p.title,
          description: p.description,
          image: p.image,
          url: p.url,
          githubUrl: p.github_url,
          technologies: p.technologies || [],
          featured: p.featured,
          sortOrder: p.sort_order,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        })),
        appearance: appRow
          ? {
              ...DEFAULT_APPEARANCE,
              id: appRow.id,
              profileId: appRow.profile_id,
              theme: appRow.theme,
              backgroundType: appRow.background_type,
              backgroundColor: appRow.background_color,
              backgroundGradient: appRow.background_gradient,
              backgroundImage: appRow.background_image,
              primaryColor: appRow.primary_color,
              secondaryColor: appRow.secondary_color,
              textColor: appRow.text_color,
              cardColor: appRow.card_color,
              cardTextColor: appRow.card_text_color,
              buttonStyle: appRow.button_style,
              buttonRadius: appRow.button_radius,
              font: appRow.font,
              layout: appRow.layout,
              cardStyle: appRow.card_style,
              animation: appRow.animation,
            }
          : { ...DEFAULT_APPEARANCE, profileId: profileRow.id },
      });
    }

    return NextResponse.json({ error: 'Invalid auth action.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Authentication error.' }, { status: 500 });
  }
}
