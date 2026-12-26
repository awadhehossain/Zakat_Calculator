<div align="center">

# 🌙 Zakat Calculator

### যাকাতের হিসাব, সহজ ও সুন্দরভাবে

A bilingual, Islamic-themed 3D web app that helps Muslims in Bangladesh<br>
work out their zakat, give it, and keep track of it every year.

[![Live site](https://img.shields.io/badge/live%20site-open%20the%20app-0e6a54?style=for-the-badge)](https://zakat-calculator-olive.vercel.app)
![Language](https://img.shields.io/badge/language-বাংলা%20%7C%20English-0f766e?style=for-the-badge)

![React](https://img.shields.io/badge/React-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0ea5e9?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-dd2c00?logo=firebase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

</div>

---

<div align="center">

وَمَا أَنفَقْتُم مِّن شَيْءٍ فَهُوَ يُخْلِفُهُ ۖ وَهُوَ خَيْرُ الرَّازِقِينَ

**"তোমরা যা কিছু (আল্লাহর পথে) ব্যয় করো, তিনি তার বিনিময় দান করেন। তিনিই সর্বোত্তম রিজিকদাতা।"**

<sub>From [Surah Saba 34:39](https://quran.com/34/39)</sub>

</div>

---

## 💡 The idea

Pick what you own, and watch it appear behind a friendly 3D character: gold, silver, cash, savings, business goods.
The app then works out your zakat, shows where you can give it, and marks the moment when you do.

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🧮 | **Zakat calculator** | Gold, silver, cash, bank savings, shares, business stock, debts and more |
| 🧔 | **3D wealth scene** | Each asset you add drops in behind the character |
| 🌱 | **Giving moment** | Your zakat leaves the pile, followed by a symbolic scene of barakah |
| 🤝 | **Trusted links** | Opens the official donation pages of known foundations |
| 📄 | **Full zakat report** | Download the whole calculation as a PDF, in Bangla or English |
| 📈 | **Yearly tracking** | Save calculations and payments with Google sign-in |
| 📖 | **Quran verses** | Verses on giving that change by themselves, with their meaning |
| 🌐 | **Two languages** | Full Bangla and English versions |
| 🌗 | **Two themes** | Morning at Al-Masjid al-Haram and a moonlit mosque, with clouds, birds and stars |

The app will **not** collect or hold anyone's money. Donations happen on each foundation's own website.

## 📐 How zakat is calculated

```text
Zakat = 2.5% × (zakatable wealth − deductible debts)      if the result reaches the nisab
```

| Rule | Value |
|---|---|
| Gold nisab, when only gold is owned | 7.5 bhori (87.48 g) |
| Silver nisab, also used for cash and mixed wealth | 52.5 bhori (612.36 g) |
| Rate | 2.5% per lunar year, or 2.577% if a solar year is followed |
| Value of gold and silver | weight × market price of that carat × 83%, the part a jeweller pays back |
| School followed by default | Hanafi |

The rules live in [`src/lib/zakat.ts`](src/lib/zakat.ts) with tests beside them. Default prices and their dates are in [`src/config/prices.ts`](src/config/prices.ts), and users can change every price in the app.

<details>
<summary><b>What counts and what does not</b></summary>

<br>

| Counts | Does not count |
|---|---|
| Gold, silver and jewellery | Your own home and car |
| Cash and mobile wallets | Clothes, furniture, phone, laptop |
| Bank balance, DPS, FDR (your own deposits) | Factory buildings and machinery |
| Trading shares and business stock | A building you rent out (saved rent counts) |
| Property bought to resell | Interest, which is given away in full instead |

</details>

## 🛠️ Tech stack

| Part | Tool |
|---|---|
| Interface | React, TypeScript, Vite, Tailwind CSS |
| 3D and motion | Three.js (React Three Fiber), Framer Motion |
| Sign-in and data | Firebase Authentication, Cloud Firestore |
| Tests | Vitest |
| Hosting | Vercel |

## 🗺️ Roadmap

- [x] **Phase 1:** project setup, themes, languages, layout
- [x] **Phase 2:** zakat logic with tests, full calculator
- [x] **Phase 3:** 3D stage, character and wealth pile
- [x] **Phase 4:** result page, downloadable zakat report, giving page, giving moment
- [x] **Phase 5:** Google sign-in, dashboard, payments in the report, security rules
- [x] **Phase 6:** speed, accessibility, mobile polish, launch guide
- [ ] Review by a qualified mufti
- [ ] Launch

## 🚀 Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/awadhehossain/Zakat_Calculator.git
cd Zakat_Calculator
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app at `http://localhost:5173` |
| `npm test` | Runs the tests |
| `npm run test:rules` | Tests the Firestore security rules (needs Java 21) |
| `npm run build` | Checks types and builds into `dist/` |
| `npm run preview` | Serves the built app |

### Using your own 3D character

The man on the rug is drawn in code. To use a model instead, put it at `public/models/character.glb` and restart `npm run dev`.
It is scaled and centred by itself, and clips whose names contain `idle` and `wave` are played. Export it without Draco compression.

The calculator needs no setup. For Google sign-in, saved records and going live, follow **[docs/DEPLOY.md](docs/DEPLOY.md)**.

## 🔒 Privacy

- The calculator works without an account, and its figures stay in the open page only.
- Reports are made on the user's own device.
- Nothing is saved unless the user signs in and chooses to save it.
- Each user can read, change, download and delete only their own data ([`firestore.rules`](firestore.rules)).
- There is no analytics.

## 📚 Sources

- [Islamic Foundation, Dhaka](https://islamicfoundation.dhaka.gov.bd/pages/static-pages/6995aa6b35ce18e1c07923b5): nisab, zakatable assets, debts and recipients
- [Monthly Alkawsar, 2024](https://www.alkawsar.com/bn/article/3570/) and [2014](https://www.alkawsar.com/bn/article/1142/): Hanafi rulings in Bangla
- [As-Sunnah Foundation zakat calculator](https://assunnahfoundation.org/zakat-calculator): silver nisab price, 83% resale value, instalments of one year
- BAJUS price list, 24 December 2026: default gold and silver prices
- [International Islamic Fiqh Academy](https://iifa-aifi.org/en/32294.html): zakat on shares
- [The Noble Qur'an Encyclopedia](https://quranenc.com): Arabic text of the verses, through [quran-json](https://github.com/risan/quran-json) (CC BY-SA 4.0). The short meanings are written in plain language for this app
- [Surah Saba 34:39](https://quran.com/34/39) and [At-Tawbah 9:60](https://quran.com/9/60)
- [Sunan Abi Dawud 1573](https://sunnah.com/abudawud:1573): nisab and rate for gold and silver

> [!IMPORTANT]
> This app is a helper, not a fatwa. Scholars differ on some points, such as worn jewellery and long-term loans.
> Please confirm your own case with a qualified scholar.

## 👤 Author

**Md. Awadhe Hossain**<br>
CSE student, United International University<br>
[GitHub @awadhehossain](https://github.com/awadhehossain)

<div align="center">
<br>
<sub>If this project helps you, please keep us in your dua. 🤲</sub>
</div>
