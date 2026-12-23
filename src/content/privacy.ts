export interface PrivacySection {
  heading: string;
  paragraphs: string[];
}

export interface PrivacyDocument {
  title: string;
  updatedLabel: string;
  updated: string;
  intro: string;
  sections: PrivacySection[];
}

const UPDATED = "22 December 2026";

export const PRIVACY: Record<"en" | "id", PrivacyDocument> = {
  en: {
    title: "Privacy Policy",
    updatedLabel: "Last updated",
    updated: UPDATED,
    intro:
      "This policy explains how Sigma Talenta Group (“we”, “the group”) handles personal data sent through sigma-talenta.com. The website is a group portal for three chapters — Professional, Manpower, and Hospitality — each of which operates its own site and services.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "When you send a message through the contact form on sigma-talenta.com, we collect the details you provide: your name, email address, WhatsApp number, company name (optional), the topic or chapter you select, and your message.",
          "For spam prevention and troubleshooting we also store the time of submission, the page you sent it from, your IP address, and your browser's user-agent string. These technical fields are not shown in the admin interface.",
        ],
      },
      {
        heading: "How we use it",
        paragraphs: [
          "We use your details only to respond to your enquiry and to route it to the chapter team best placed to help — Professional, Manpower, or Hospitality.",
          "We do not sell personal data, and we do not use contact submissions for automated decision-making or profiling.",
        ],
      },
      {
        heading: "Who can see it",
        paragraphs: [
          "Your message is visible to authorised administrators of Sigma Talenta Group and, where relevant, to the team of the chapter you selected.",
          "We do not share your data with third parties except the service providers that host this website and our API, and where we are required to do so by law.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "Contact messages are kept for as long as needed to handle your enquiry and for our business records afterwards.",
          "Technical request data used for spam prevention is retained only for a limited period and is not exposed to administrators.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "This website stores your language preference in a single cookie (NEXT_LOCALE). We do not use advertising cookies or third-party analytics cookies.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          "You may ask us to access, correct, or delete the personal data you sent us. Email solutions@sigma-talenta.com and we will respond within a reasonable time.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Questions about this policy can be sent to solutions@sigma-talenta.com or to Sigma Talenta Group, Jl. Bintaro Raya No. 8, Kebayoran Lama, Jakarta Selatan 12240, Indonesia.",
        ],
      },
    ],
  },
  id: {
    title: "Kebijakan Privasi",
    updatedLabel: "Terakhir diperbarui",
    updated: UPDATED,
    intro:
      "Kebijakan ini menjelaskan bagaimana Sigma Talenta Group (“kami”, “grup”) menangani data pribadi yang dikirim melalui sigma-talenta.com. Situs ini adalah portal grup untuk tiga bab — Professional, Manpower, dan Hospitality — yang masing-masing memiliki situs dan layanan sendiri.",
    sections: [
      {
        heading: "Data yang kami kumpulkan",
        paragraphs: [
          "Saat Anda mengirim pesan melalui formulir kontak di sigma-talenta.com, kami mengumpulkan data yang Anda berikan: nama, alamat email, nomor WhatsApp, nama perusahaan (opsional), topik atau bab yang Anda pilih, dan pesan Anda.",
          "Untuk mencegah spam dan menelusuri gangguan, kami juga menyimpan waktu pengiriman, halaman asal pesan, alamat IP, dan user-agent browser Anda. Data teknis ini tidak ditampilkan di antarmuka admin.",
        ],
      },
      {
        heading: "Cara kami menggunakannya",
        paragraphs: [
          "Data Anda hanya kami gunakan untuk menanggapi pertanyaan dan mengarahkannya ke tim bab yang paling tepat — Professional, Manpower, atau Hospitality.",
          "Kami tidak menjual data pribadi dan tidak menggunakan kiriman formulir untuk pengambilan keputusan otomatis atau profiling.",
        ],
      },
      {
        heading: "Siapa yang dapat melihatnya",
        paragraphs: [
          "Pesan Anda dapat dilihat oleh administrator Sigma Talenta Group yang berwenang dan, bila relevan, tim bab yang Anda pilih.",
          "Kami tidak membagikan data Anda kepada pihak ketiga selain penyedia layanan yang menghosting situs ini dan API kami, serta bila diwajibkan oleh hukum.",
        ],
      },
      {
        heading: "Berapa lama kami menyimpannya",
        paragraphs: [
          "Pesan kontak disimpan selama diperlukan untuk menangani pertanyaan Anda dan untuk arsip bisnis kami setelahnya.",
          "Data teknis permintaan untuk pencegahan spam hanya disimpan untuk jangka waktu terbatas dan tidak tersedia bagi administrator.",
        ],
      },
      {
        heading: "Cookie",
        paragraphs: [
          "Situs ini menyimpan preferensi bahasa Anda dalam satu cookie (NEXT_LOCALE). Kami tidak menggunakan cookie iklan atau cookie analitik pihak ketiga.",
        ],
      },
      {
        heading: "Pilihan Anda",
        paragraphs: [
          "Anda dapat meminta akses, koreksi, atau penghapusan data pribadi yang Anda kirimkan. Email ke solutions@sigma-talenta.com dan kami akan menanggapi dalam waktu yang wajar.",
        ],
      },
      {
        heading: "Kontak",
        paragraphs: [
          "Pertanyaan tentang kebijakan ini dapat dikirim ke solutions@sigma-talenta.com atau ke Sigma Talenta Group, Jl. Bintaro Raya No. 8, Kebayoran Lama, Jakarta Selatan 12240, Indonesia.",
        ],
      },
    ],
  },
};
