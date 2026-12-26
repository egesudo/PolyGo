/**
 * Professional Legal and Trust Content for PolyGo
 * Created for: Istanbul Okan University Student Project
 */

export const LEGAL_CONTENT = {
  about: {
    title: "About PolyGo",
    intro: "PolyGo is a playful place to practise a new language: you talk with an AI partner in real-life missions, get feedback as you go, and earn XP while Poly, your chameleon sidekick, levels up with you.",
    sections: [
      {
        heading: "Who we are",
        content: "PolyGo began as an academic project at Istanbul Okan University, built by a multidisciplinary team of 12 students from IT (Information Systems and Technologies), International Trade, Business and Finance."
      },
      {
        heading: "Why we built it",
        content: "Speaking is the hardest part of learning a language and the part people practise least. PolyGo gives you a patient partner to talk to any time, in situations you will actually meet, without the pressure of a classroom."
      },
      {
        heading: "How it works",
        content: "Missions are short role-plays, like ordering at a café or checking in at a hotel, where the AI answers in character and points out what to fix. World Explorer turns countries into short stories with a quiz, and My Vocabulary turns the words you save into new readings. Everything you finish earns XP."
      },
      {
        heading: "What's next",
        content: "We keep adding missions and polishing the experience. A Pro plan with more daily AI turns and extra mission tracks is planned; PolyGo's core will stay free."
      }
    ]
  },
  contact: {
    title: "Contact Us",
    intro: "We'd love to hear from you! Whether you're a student looking for support, a language enthusiast with feedback, or a potential partner interested in our vision.",
    channels: [
      {
        type: "Support",
        description: "Need help with your account or progress? We're here for you.",
        email: "contact@polygoapp.com"
      },
      {
        type: "Feedback",
        description: "Have ideas on how we can improve? Your input drives our innovation.",
        email: "contact@polygoapp.com"
      },
      {
        type: "Partnerships",
        description: "Interested in academic or business collaborations?",
        email: "contact@polygoapp.com"
      }
    ]
  },
  footer: {
    platform: "PolyGo AI-Powered Language Learning Platform",
    org: "Istanbul Okan University",
    location: "Istanbul, Türkiye",
    email: "contact@polygoapp.com",
    trustBadge: "Your progress is our priority. We protect your data with industry-standard encryption and transparent privacy practices."
  },
  privacyPolicy: {
    title: "Privacy Policy",
    lastUpdated: "May 1, 2026",
    sections: [
      {
        heading: "1. Information We Collect",
        content: "We collect information necessary to provide and improve our services: \n• Account Data: Email, username, and authentication details. \n• Usage Data: Learning progress, quiz results, and interaction with AI tutors. \n• Cookies and local storage: Used to keep you signed in and remember your cookie choices."
      },
      {
        heading: "2. How We Use Data",
        content: "Your data is used solely to personalize your learning path, track your achievements, and ensure the security of our platform. We analyze aggregated usage patterns to improve our AI models and curriculum."
      },
      {
        heading: "3. Data Storage",
        content: "All user data is stored on Supabase's cloud infrastructure, which encrypts data at rest, ensuring your information stays private."
      },
      {
        heading: "4. Third-Party Services",
        content: "We utilize selected third-party providers: \n• Supabase: For authentication and database management. \n• Google Gemini API: Generates the AI replies, stories and readings. The messages you write in missions, your chosen language and level, and the words you ask a reading for are sent to Google to produce a response. \n• Google Sign-In: Only if you choose 'Continue with Google'."
      },
      {
        heading: "5. Data Protection Commitment",
        content: "As a project of Istanbul Okan University, we adhere to high ethical standards in data management. We implement technical and organizational measures to protect your data against unauthorized access."
      },
      {
        heading: "6. User Rights (GDPR & KVKK)",
        content: "Regardless of your location, we respect your rights to access, update, export, or delete your personal data. You may request your data profile at any time."
      },
      {
        heading: "7. Contact Privacy",
        content: "For any privacy-related inquiries or to exercise your rights, please contact us at: contact@polygoapp.com"
      }
    ]
  },
  security: {
    title: "Your Data is Safe",
    points: [
      {
        title: "End-to-End Encryption",
        description: "All data transferred between your browser and our servers is protected by 256-bit SSL encryption."
      },
      {
        title: "Secure Authentication",
        description: "We use Supabase Auth for high-security login flows, supporting Google OAuth and password hashing."
      },
      {
        title: "Strict Privacy",
        description: "We never sell your personal data to third parties. Your learning progress is for your eyes only."
      },
      {
        title: "Transparent Cookies",
        description: "We only use cookies that are essential for the app to function or for improving the experience."
      }
    ]
  }
};
