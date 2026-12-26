import type { Lang } from '../store/settings'

export interface Verse {
  surah: number
  ayah: number
  /**
   * Full ayah, Uthmani script, from The Noble Qur'an Encyclopedia (quranenc.com). Never edit by hand.
   * The source writes open tanwin with font-specific codes (U+0657, U+065E, U+0656). Here they use
   * the standard Unicode marks (U+08F0, U+08F1, U+08F2), so every font shows the right sign.
   */
  arabic: string
  name: Record<Lang, string>
  /** A plain-language meaning, not a published translation. */
  meaning: Record<Lang, string>
}

export const VERSES: Verse[] = [
  {
    surah: 2,
    ayah: 43,
    arabic: 'وَأَقِيمُواْ ٱلصَّلَوٰةَ وَءَاتُواْ ٱلزَّكَوٰةَ وَٱرۡكَعُواْ مَعَ ٱلرَّـٰكِعِينَ',
    name: { bn: 'সূরা আল-বাকারা', en: 'Surah Al-Baqarah' },
    meaning: {
      bn: 'সালাত কায়েম করো, যাকাত দাও এবং যারা রুকু করে তাদের সঙ্গে রুকু করো।',
      en: 'Establish prayer, give zakat, and bow down with those who bow.',
    },
  },
  {
    surah: 2,
    ayah: 110,
    arabic: 'وَأَقِيمُواْ ٱلصَّلَوٰةَ وَءَاتُواْ ٱلزَّكَوٰةَۚ وَمَا تُقَدِّمُواْ لِأَنفُسِكُم مِّنۡ خَيۡرࣲ تَجِدُوهُ عِندَ ٱللَّهِۗ إِنَّ ٱللَّهَ بِمَا تَعۡمَلُونَ بَصِيرࣱ',
    name: { bn: 'সূরা আল-বাকারা', en: 'Surah Al-Baqarah' },
    meaning: {
      bn: 'সালাত কায়েম করো ও যাকাত দাও। নিজেদের জন্য যে ভালো কাজ আগে পাঠাবে, তা আল্লাহর কাছে পাবে। তোমরা যা করো, আল্লাহ তা দেখেন।',
      en: 'Establish prayer and give zakat. Whatever good you send ahead for yourselves, you will find it with Allah. Allah sees all that you do.',
    },
  },
  {
    surah: 2,
    ayah: 261,
    arabic: 'مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتۡ سَبۡعَ سَنَابِلَ فِي كُلِّ سُنۢبُلَةࣲ مِّاْئَةُ حَبَّةࣲۗ وَٱللَّهُ يُضَٰعِفُ لِمَن يَشَآءُۚ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ',
    name: { bn: 'সূরা আল-বাকারা', en: 'Surah Al-Baqarah' },
    meaning: {
      bn: 'যারা আল্লাহর পথে নিজেদের সম্পদ ব্যয় করে, তাদের উপমা একটি শস্যদানা, যা থেকে সাতটি শীষ জন্মায়, প্রতিটি শীষে একশ দানা। আল্লাহ যাকে ইচ্ছা বহুগুণ বাড়িয়ে দেন। আল্লাহ প্রাচুর্যময়, সর্বজ্ঞ।',
      en: 'Those who spend their wealth in the way of Allah are like a grain that grows seven ears, with a hundred grains in each. Allah multiplies for whom He wills. He is All-Bountiful, All-Knowing.',
    },
  },
  {
    surah: 2,
    ayah: 274,
    arabic: 'ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُم بِٱلَّيۡلِ وَٱلنَّهَارِ سِرࣰّا وَعَلَانِيَةࣰ فَلَهُمۡ أَجۡرُهُمۡ عِندَ رَبِّهِمۡ وَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ',
    name: { bn: 'সূরা আল-বাকারা', en: 'Surah Al-Baqarah' },
    meaning: {
      bn: 'যারা রাতে ও দিনে, গোপনে ও প্রকাশ্যে নিজেদের সম্পদ ব্যয় করে, তাদের প্রতিদান তাদের রবের কাছে আছে। তাদের কোনো ভয় নেই, তারা চিন্তিতও হবে না।',
      en: 'Those who give from their wealth by night and by day, in secret and in public, have their reward with their Lord. They will have no fear, and they will not grieve.',
    },
  },
  {
    surah: 2,
    ayah: 276,
    arabic: 'يَمۡحَقُ ٱللَّهُ ٱلرِّبَوٰاْ وَيُرۡبِي ٱلصَّدَقَٰتِۗ وَٱللَّهُ لَا يُحِبُّ كُلَّ كَفَّارٍ أَثِيمٍ',
    name: { bn: 'সূরা আল-বাকারা', en: 'Surah Al-Baqarah' },
    meaning: {
      bn: 'আল্লাহ সুদকে মুছে দেন আর দানকে বাড়িয়ে দেন। কোনো অকৃতজ্ঞ পাপীকে আল্লাহ ভালোবাসেন না।',
      en: 'Allah wipes out interest and makes charity grow. Allah does not love any ungrateful sinner.',
    },
  },
  {
    surah: 3,
    ayah: 92,
    arabic: 'لَن تَنَالُواْ ٱلۡبِرَّ حَتَّىٰ تُنفِقُواْ مِمَّا تُحِبُّونَۚ وَمَا تُنفِقُواْ مِن شَيۡءࣲ فَإِنَّ ٱللَّهَ بِهِۦ عَلِيمࣱ',
    name: { bn: 'সূরা আলে ইমরান', en: 'Surah Ali Imran' },
    meaning: {
      bn: 'তোমরা যা ভালোবাসো তা থেকে ব্যয় না করা পর্যন্ত কখনো পুণ্য লাভ করবে না। আর তোমরা যা কিছু ব্যয় করো, আল্লাহ তা জানেন।',
      en: 'You will never reach true goodness until you give from what you love. And whatever you give, Allah knows it well.',
    },
  },
  {
    surah: 9,
    ayah: 103,
    arabic: 'خُذۡ مِنۡ أَمۡوَٰلِهِمۡ صَدَقَةࣰ تُطَهِّرُهُمۡ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيۡهِمۡۖ إِنَّ صَلَوٰتَكَ سَكَنࣱ لَّهُمۡۗ وَٱللَّهُ سَمِيعٌ عَلِيمٌ',
    name: { bn: 'সূরা আত-তাওবা', en: 'Surah At-Tawbah' },
    meaning: {
      bn: 'তাদের সম্পদ থেকে সদকা গ্রহণ করুন, যা দিয়ে আপনি তাদের পবিত্র ও পরিশুদ্ধ করবেন, আর তাদের জন্য দোয়া করুন। আপনার দোয়া তাদের জন্য প্রশান্তি। আল্লাহ সব শোনেন, সব জানেন।',
      en: 'Take charity from their wealth, by which you cleanse and purify them, and pray for them. Your prayer is a comfort to them. Allah hears all and knows all.',
    },
  },
  {
    surah: 51,
    ayah: 19,
    arabic: 'وَفِيٓ أَمۡوَٰلِهِمۡ حَقࣱّ لِّلسَّآئِلِ وَٱلۡمَحۡرُومِ',
    name: { bn: 'সূরা আয-যারিয়াত', en: 'Surah Adh-Dhariyat' },
    meaning: {
      bn: 'তাদের সম্পদে প্রার্থী ও বঞ্চিতের অধিকার ছিল।',
      en: 'In their wealth there was a rightful share for the one who asks and the one who is deprived.',
    },
  },
]
