# GymSphere Project Structure

```text
/
├── docs/
│   └── ARCHITECTURE.md              # Multi-tenant architecture & security notes
├── supabase/
│   └── migrations/
│       └── 0001_initial_schema.sql  # Core multi-tenant tables & RLS policies
├── src/
│   ├── app/
│   │   ├── globals.css              # Tailwind v4 & dark/light theme tokens
│   │   ├── layout.tsx               # Root layout with ThemeProvider
│   │   └── page.tsx                 # GymSphere SaaS landing page
│   ├── components/
│   │   ├── shared/
│   │   │   ├── footer.tsx           # Global footer
│   │   │   ├── navbar.tsx           # Responsive navigation bar
│   │   │   ├── theme-provider.tsx   # Dark/light theme context
│   │   │   └── theme-toggle.tsx     # Theme switch button
│   │   └── ui/
│   │       ├── button.tsx           # Reusable Button primitive
│   │       ├── card.tsx             # Reusable Card primitives
│   │       └── input.tsx            # Accessible Input primitive
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── admin.ts             # Server-only service_role client
│   │   │   ├── client.ts            # Browser anon client
│   │   │   └── server.ts            # Server Component / Action client
│   │   └── utils.ts                 # Class name merge helper (cn)
│   └── middleware.ts                # Session refresh & subdomain routing
├── .env.example                     # Required environment variables template
├── DEVELOPMENT_ROADMAP.md           # Phased implementation roadmap
├── PROJECT_STRUCTURE.md             # This file
└── README.md                        # Project overview & setup
```
