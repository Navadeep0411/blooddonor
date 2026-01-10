# Blood Nest - Blood Donation Platform

A full-stack blood donation platform connecting patients with blood donors in their area.

## Features

- **User Authentication**: Unified registration with role selection (Patient/Donor)
- **Donor Registration**: Complete donor profiles with blood group, location, and contact info
- **Patient Search**: Search for blood donors by blood group and pincode
- **Direct Contact**: Contact donors directly via phone using tel: links
- **Responsive Design**: Mobile-friendly UI matching the original design

## Tech Stack

- **Frontend**: React (Vite)
- **Backend**: Supabase (PostgreSQL + Auth)
- **Authentication**: Supabase Auth (JWT)
- **Routing**: React Router DOM
- **Styling**: CSS Modules

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

### 1. Clone and Install Dependencies

```bash
cd frontend
npm install
```

### 2. Set Up Supabase

1. Create a new project at [Supabase](https://supabase.com)
2. Go to SQL Editor and run the migration:
   - Open `supabase/migrations/initial_schema.sql`
   - Copy the entire content
   - Paste and execute in Supabase SQL Editor

3. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy your Project URL and anon/public key

### 3. Configure Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key (optional, for chatbot feature)
```

### 4. Run the Development Server

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
blood-donor/
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API and Supabase services
│   │   ├── context/         # React context (Auth)
│   │   └── App.jsx          # Main app component
│   └── package.json
├── supabase/
│   └── migrations/          # Database schema
└── README.md
```

## Key Features Implementation

### Authentication Flow

1. **Registration**: Users register with email, password, pincode, and select role (Patient/Donor)
2. **Profile Creation**: On registration, a profile is created in the `profiles` table
3. **Donor Profile**: Donors complete their profile with additional details (blood group, phone, etc.)

### Database Schema

- **profiles**: User profiles with role and pincode
- **donors**: Donor-specific information (blood group, location, phone)

### Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Patients can search donors by pincode and blood group

## Validation Rules

- **Email**: Valid email format required
- **Password**: Minimum 6 characters
- **Pincode**: Exactly 6 digits, mandatory
- **Phone**: 10 digits, formatted as +91XXXXXXXXXX
- **Blood Group**: Must be selected from predefined list

## Pages

- **Home** (`/`): Hero section with CTAs and stats
- **Register** (`/register`): Unified registration with role selection
- **Login** (`/login`): User authentication
- **Donor Register** (`/donor-register`): Complete donor profile form
- **Find Blood** (`/find-blood`): Search for donors by blood group and pincode
- **Donate** (`/donate`): Landing page for donation

## Build for Production

```bash
cd frontend
npm run build
```

The production build will be in the `frontend/dist` directory.

## Notes

- All phone numbers are stored and displayed in Indian format (+91XXXXXXXXXX)
- Pincode is mandatory for all users
- Contact buttons use tel: links for direct phone dialing
- UI design matches the provided screenshots exactly

