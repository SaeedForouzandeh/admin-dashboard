# 🛍️ Admin Dashboard

### Modern E-Commerce Admin Panel (React + FastAPI)

یک **پنل مدیریت فروشگاه مدرن، مقیاس‌پذیر و امن** برای مدیریت محصولات، سفارشات و مشتریان — توسعه داده شده با **React 18** و **FastAPI**.

![React](https://img.shields.io/badge/React-18.2.0-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100.0-green)
![Material-UI](https://img.shields.io/badge/Material--UI-5.14.0-purple)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

<div dir="rtl">

## 📌 معرفی پروژه

این پروژه یک **Admin Dashboard کامل برای فروشگاه‌های آنلاین** است که با تمرکز بر:

* تجربه کاربری حرفه‌ای (UX/UI)
* امنیت بالا
* معماری تمیز (Clean Architecture)
* توسعه‌پذیری و نگهداری آسان

طراحی و پیاده‌سازی شده است.

---

## ✨ قابلیت‌ها

### 🎨 رابط کاربری (UI/UX)

* تم **Dark / Light** با ذخیره‌سازی تنظیمات کاربر
* طراحی مدرن و مینیمال (Material Design)
* کاملاً **Responsive**
* انیمیشن‌های نرم و حرفه‌ای
* استفاده از **Material-UI (MUI)**

---

### 🔐 احراز هویت و امنیت

* ورود و خروج با **JWT Authentication**
* ثبت‌نام کاربر
* **Auto Refresh Token**
* Session Management
* محافظت از مسیرها (Protected Routes)
* سطح‌بندی دسترسی کاربران

---

### 📦 مدیریت محصولات

* مشاهده لیست محصولات
* افزودن محصول جدید (با آپلود تصویر)
* ویرایش و حذف محصولات
* جستجو و فیلتر پیشرفته
* مرتب‌سازی و صفحه‌بندی
* حذف گروهی محصولات

---

### 🛒 مدیریت سفارشات

* مشاهده سفارشات
* ایجاد سفارش جدید
* تغییر وضعیت سفارش
* حذف سفارش
* گزارش‌گیری و آمار

---

### 👥 مدیریت مشتریان

* مشاهده لیست مشتریان
* افزودن، ویرایش و حذف مشتری
* نمایش آمار خرید هر مشتری

---

## 🚀 راه‌اندازی پروژه

### پیش‌نیازها

* **Node.js ≥ 16**
* **Python ≥ 3.8**
* npm یا yarn

---

### 🔧 راه‌اندازی Frontend

```bash
git clone https://github.com/saeedforouzandeh/admin-dashboard.git
cd admin-dashboard

npm install
npm run dev
```

📍 برنامه در آدرس زیر اجرا می‌شود:
`http://localhost:3000`

---

### ⚙️ راه‌اندازی Backend (FastAPI)

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

📍 API در آدرس زیر در دسترس است:
`http://localhost:8000`

---

## 📁 ساختار پروژه

```text
admin-dashboard/
├── src/
│   ├── components/        # کامپوننت‌های قابل استفاده مجدد
│   ├── pages/             # صفحات اصلی
│   ├── layouts/           # Layout ها
│   ├── context/           # Context API
│   ├── services/          # ارتباط با API
│   ├── hooks/             # Custom Hooks
│   ├── routes/            # Route Configuration
│   ├── styles/            # Theme و استایل‌ها
│   └── utils/             # توابع کمکی
├── public/
└── backend/
    ├── main.py
    ├── requirements.txt
    └── database/
```

---

## 🧰 تکنولوژی‌ها

### Frontend

* React 18
* Vite
* React Router v6
* Material-UI (MUI)
* Axios
* Context API

### Backend

* FastAPI
* JWT Authentication
* Pydantic
* SQLite / PostgreSQL
* CORS Middleware

---

## 🌐 API Endpoints (نمونه)

### Authentication

```
POST   /accounts/login
POST   /accounts/register
POST   /accounts/refresh
POST   /accounts/logout
GET    /accounts/me
```

### Products

```
GET    /products/
POST   /products/create
PUT    /products/update/{id}
DELETE /products/delete/{id}
```

### Orders

```
GET    /orders/
POST   /orders/create
PUT    /orders/update/{id}
DELETE /orders/delete/{id}
```

---

## 🧪 حساب‌های تست

```text
Admin
Username: admin
Password: password123

User
Username: user
Password: user123456
```

---

## 🛠️ اسکریپت‌ها

```bash
npm run dev        # Development
npm run build      # Production build
npm run preview    # Preview build
npm run lint       # Lint code
npm run format     # Format code
```

---

## 🤝 مشارکت (Contributing)

مشارکت‌ها خوش‌آمد هستند ❤️

1. Fork کنید
2. Branch بسازید
3. Commit بزنید
4. Push کنید
5. Pull Request ارسال کنید

---

## 📄 مجوز

این پروژه تحت **MIT License** منتشر شده است.
جزئیات در فایل `LICENSE`.

---

## 👤 توسعه‌دهنده

**Saeed Forouzandeh**

* GitHub: [https://github.com/saeedforouzandeh](https://github.com/saeedforouzandeh)
* LinkedIn: [https://www.linkedin.com/in/saeed-forouzandeh/](https://www.linkedin.com/in/saeed-forouzandeh/)

---

⭐ اگر پروژه برات مفید بود، **Star** فراموش نشه!

</div>

---
