# Multi-Pet Care App

A comprehensive mobile-first pet care application supporting cats, dogs, birds, hamsters, and turtles.

## Architecture

- **Frontend**: React + TypeScript + Vite (port 5000, served by Express)
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **AI**: OpenAI GPT-4o (via Replit AI Integrations) for chat and product recommendations
- **Styling**: Tailwind CSS + shadcn/ui + Framer Motion

## Key Features

### Pet Profiles
- Multi-species support: cats, dogs, birds, hamsters, turtles
- Pet type selector with icons in `CatForm.tsx` (file name kept for routing compat)
- Dashboard at `/cat/:id` with stats, reminders, food calculator

### AI Chat (`AIChat.tsx`)
- Context-aware pet advice using GPT-4o
- Image upload and analysis support
- Floats as a button on Home and Dashboard pages

### Reminder System
- CRUD reminders per pet with frequency options
- `ReminderManager.tsx` runs globally (every 10s check)
- Custom notification sounds from mixkit.co CDN

### Pet Shop (`/shop`)
- Product listings with emoji images (12 products across 6 categories)
- Filters: pet type pills, category select, price range slider
- Wishlist (heart button) saved in local state
- Cart with quantity controls and checkout
- Product detail view with ratings and reviews
- AI-powered product recommendations tab (uses OpenAI)
- Nearby Stores tab with OpenStreetMap embed + store cards

### Cat Sticker Packs (`/stickers`)
- 8 cat breed packs: Siamese, Persian, Maine Coon, British Shorthair, Bengal, Scottish Fold, Ragdoll, Tabby
- 8 stickers per pack (64 total)
- Tap to copy emoji to clipboard
- Heart to save favorites (shown in a strip at the top)
- Search by breed name or trait tag

## Navigation (Bottom Navbar)
- Home → `/`
- Shop → `/shop`
- Add (center FAB) → `/add-cat`
- Stickers → `/stickers`

## File Structure

```
shared/
  schema.ts       - Pet + Reminder DB schema (generic 'pets' table, aliases for 'cats')
  routes.ts       - Typed API route definitions with Zod schemas
  models/
    chat.ts       - Chat message types

server/
  index.ts        - Express server entry
  routes.ts       - All API route handlers
  storage.ts      - DatabaseStorage class (CRUD for pets + reminders)
  db.ts           - Drizzle DB connection

client/src/
  App.tsx                  - Router setup
  components/
    Layout.tsx             - Shell with bottom nav
    AIChat.tsx             - Floating AI chat component
    ReminderManager.tsx    - Background reminder checker
    ReminderList.tsx       - Reminder list for pet dashboard
    FoodCalculator.tsx     - Food amount calculator dialog
    ui/                    - shadcn/ui components
  hooks/
    use-cats.ts            - Pet + Reminder query/mutation hooks (with cat aliases)
  pages/
    Home.tsx               - Pet list page
    CatDashboard.tsx       - Individual pet dashboard
    CatForm.tsx            - Create/edit pet form
    ReminderForm.tsx       - Create/edit reminder form
    Shop.tsx               - Full e-commerce shop
    Stickers.tsx           - Cat breed sticker packs
    not-found.tsx          - 404 page
```

## Environment Variables / Secrets
- `SESSION_SECRET` - Express session secret
- `AI_INTEGRATIONS_OPENAI_API_KEY` - Set by Replit AI Integration
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - Set by Replit AI Integration
- `DATABASE_URL` - Set by Replit PostgreSQL

## Database
Run `npm run db:push` to sync schema changes to the PostgreSQL database.
