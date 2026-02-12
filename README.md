# ⛪ Church Admin Panel

A modern, feature-rich administration panel for church management built with Next.js 16, TypeScript, and Tailwind CSS.

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-38bdf8)

## ✨ Features

- 📊 **Dashboard** - Live statistics and recent activity
- 💰 **Donations** - Track donations with filters and CSV export
- 📝 **Blog** - Full CRUD with beautiful editor
- 🖼️ **Gallery** - Image management with categories
- 📅 **Events** - Event scheduling and management
- 🎥 **Sermons** - YouTube integration for sermons
- 🙏 **Prayer Requests** - Manage prayer requests
- 📩 **Contact Messages** - Handle contact form submissions
- ⚙️ **Settings** - Configure church information
- 🎨 **Beautiful UI** - Modern design with smooth animations
- 📱 **Responsive** - Works on desktop, tablet, and mobile
- 🔓 **Demo Mode** - No authentication required for testing

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Login (Demo Mode)
1. Click "Go to Admin Login"
2. Enter any email and password
3. Click "Sign In"

## 📖 Documentation

- **[PROJECT-SUMMARY.md](PROJECT-SUMMARY.md)** - Complete project overview
- **[DEVELOPER-GUIDE.md](DEVELOPER-GUIDE.md)** - Developer documentation
- **[FUNCTIONALITY.md](FUNCTIONALITY.md)** - Feature documentation
- **[ANIMATIONS.md](ANIMATIONS.md)** - Animation system
- **[BLOG-EDITOR.md](BLOG-EDITOR.md)** - Blog editor details
- **[EXPORT-FEATURE.md](EXPORT-FEATURE.md)** - CSV export functionality

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** React Context API

## 🎯 Key Features

### Full CRUD Operations

| Module | Create | Read | Update | Delete |
|--------|--------|------|--------|--------|
| Blog | ✅ | ✅ | ✅ | ✅ |
| Gallery | ✅ | ✅ | ❌ | ✅ |
| Events | ✅ | ✅ | ✅ | ✅ |
| Sermons | ✅ | ✅ | ✅ | ✅ |
| Prayers | ❌ | ✅ | ✅ | ❌ |
| Contacts | ❌ | ✅ | ✅ | ❌ |
| Donations | ❌ | ✅ | ❌ | ❌ |
| Settings | ❌ | ✅ | ✅ | ❌ |

### Donations Management
- Filter by purpose and date range
- Export to CSV with filters applied
- Live total calculation
- Anonymous donor support

### Blog Management
- Auto-slug generation from title
- Character counter for content
- Draft/Published status toggle
- Live preview

### UI/UX Features
- Responsive sidebar navigation
- Mobile hamburger menu
- Smooth animations throughout
- Card hover effects
- Button ripple effects
- Modal dialogs
- Empty states

## 📁 Project Structure

```
church-admin-panel/
├── app/admin/              # Admin pages
│   ├── layout.tsx          # Admin layout with sidebar
│   ├── page.tsx            # Dashboard
│   ├── blog/               # Blog management
│   ├── donations/          # Donations with filters
│   └── ...                 # Other modules
├── lib/
│   ├── context/
│   │   └── AdminContext.tsx # Global state
│   ├── types.ts            # TypeScript types
│   └── mock-data.ts        # Demo data
└── components/             # Reusable components
```

## 🔧 Development

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🚀 Deployment

### Vercel (Recommended)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Other Platforms
1. Build: `npm run build`
2. Start: `npm start`
3. Port: 3000

## 🌟 Future Enhancements

- [ ] Backend integration (PostgreSQL + Prisma)
- [ ] Real authentication (NextAuth.js)
- [ ] Image upload to cloud storage
- [ ] Rich text editor for blog
- [ ] Email notifications
- [ ] Analytics dashboard
- [ ] Dark mode
- [ ] PWA support

## 📝 License

MIT License - Open source and free to use

## 🤝 Contributing

Contributions welcome! Please submit a Pull Request.

---

**Made with ❤️ for churches everywhere**
