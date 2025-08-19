***

# Podcast Summarizer

Welcome to **Podcast Summarizer** — your smart assistant that transforms lengthy podcast episodes into concise, insightful summaries. Say goodbye to long listening hours and get the key takeaways in a snap!

***

## 🚀 Features

- **Upload Podcasts or Audio Files** — Easily upload your favorite podcast episodes for processing.
- **Accurate Transcriptions** — Powered by cutting-edge speech-to-text APIs for crystal-clear transcriptions.
- **AI-Powered Summaries** — Quickly generate concise, human-like summaries using advanced language models.
- **User Authentication & Profiles** — Secure sign-up / login with email confirmation powered by Supabase.
- **Secure Data Access** — Your data is protected with robust Row-Level Security (RLS) policies.
- **Cloud-Ready Deployment** — Designed for seamless deployment on Vercel and integration with Supabase backend.

***

## ⚙️ How It Works

1. **Upload your podcast episode audio file.**
2. **Automatically transcribe the audio to text.**
3. **Generate an AI-powered summary of the transcription.**
4. **View, save, or share your summarized content easily.**

***

## 🛠️ Tech Stack

- **Frontend:** Next.js (React framework)
- **Backend & Database:** Supabase (PostgreSQL + Authentication)
- **Transcription API:** AssemblyAI
- **AI Summarization:** OpenAI GPT models & Gemini API
- **Hosting:** Vercel (planned for deployment)

***

## 💻 Running Locally

To run this project on your machine:

1. Clone the repo:

```bash
git clone https://github.com/NikhilInnovates/podcast-summarizer.git
cd podcast-summarizer
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

OPENAI_API_KEY=your-openai-api-key
ASSEMBLYAI_API_KEY=your-assemblyai-api-key
GEMINI_API_KEY=your-gemini-api-key

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Start the development server:

```bash
npm run dev
```

Open your browser at [http://localhost:3000](http://localhost:3000) to explore the app.

***

## 📦 Future Deployment

Currently, development and hosting are planned on **Vercel**, with configurations for production environment variables and Supabase security policies.

***

## 🤝 Contributing

Contributions are welcome! Whether it's fixing bugs, improving UI, or adding features, feel free to submit pull requests or open issues.

***

## 📬 Contact

Created and maintained by **NikhilInnovates**  
Email: panchalnikhil1710@gmail.com 
GitHub: [github.com/NikhilInnovates](https://github.com/NikhilInnovates)

***

## 🎉 Acknowledgments

Thanks to the open-source community, Vercel, Supabase, OpenAI, and AssemblyAI for making this project possible!

***
