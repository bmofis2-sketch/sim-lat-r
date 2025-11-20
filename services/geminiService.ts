import { GoogleGenAI } from "@google/genai";

// Fallback responses for when API key is missing, invalid, or network fails.
// This allows the app to be shared publicly via link without requiring every user to have a Google Account/API Key.
const getFallbackAnalysis = (magnitude: number): string => {
  if (magnitude < 5.0) {
    return `**Analiz (Çevrimdışı Mod):**

1. **BM Vizyon Konutları (LRB):**
Bu büyüklükteki (hafif) sarsıntılarda izolatörler henüz tam deplasman kapasitesine ulaşmaz. Ancak kauçuk katmanlar titreşimi sönümler ve üst yapıda konforu korur. Bina neredeyse hiç hissetmez.

2. **Sabit Tabanlı Yapı:**
Bina elastik sınırlar içinde davranır. Hissedilir bir sallantı olur, avizeler sallanır ancak yapısal bir hasar veya çatlak oluşması beklenmez.

3. **Sonuç:**
Düşük şiddette bile izolatörlü yapı, bina sakinlerine deprem olduğunu hissettirmeyerek panik oluşumunu engeller.`;
  } else if (magnitude < 7.2) {
    return `**Analiz (Çevrimdışı Mod):**

1. **BM Vizyon Konutları (LRB):**
Orta-Yüksek şiddette izolatörler aktif olarak devreye girer. Kurşun çekirdek (Lead Core) enerji sönümlemeye başlar. Bina zemin hareketinden ayrışır (dekuple olur) ve bir bütün kütle olarak yavaşça salınır.

2. **Sabit Tabanlı Yapı:**
Ciddi salınımlar başlar. "Kamçı etkisi" nedeniyle üst katlarda ivme zemin ivmesinin 2-3 katına çıkabilir. Duvarlarda çatlaklar, eşyaların devrilmesi ve yapısal olmayan hasarlar oluşur.

3. **Sonuç:**
Sabit binada içerideki eşyalar ve insanlar savrulurken, BM Vizyon Konutları'nda sarsıntı çok daha yumuşak (uzun periyotlu) hissedilir.`;
  } else {
    return `**Analiz (Çevrimdışı Mod - KRİTİK):**

1. **BM Vizyon Konutları (LRB):**
Yıkıcı deprem anı! İzolatörler maksimum esneme kapasitelerine ulaşarak deprem enerjisinin %80-90'ını temel seviyesinde yutar. Üst yapı güvenli kalır, kolon ve kirişlerde kalıcı hasar oluşmaz.

2. **Sabit Tabanlı Yapı:**
Simülasyonda görüldüğü gibi, bina kapasitesini aşan yükler altındadır. Göreli kat ötelemeleri (drift) sınırları aşar. Plastik mafsallar oluşur ve taşıyıcı sistem çökebilir (YIKILMA).

3. **Sonuç:**
Bu şiddetteki bir depremde sabit bina hayati risk taşırken, izolatörlü bina "Hemen Kullanım" performans seviyesini korur. Depremden hemen sonra binaya güvenle girilebilir.`;
  }
};

export const getSimulationAnalysis = async (magnitude: number): Promise<string> => {
  // 1. Check API Key availability safely
  const apiKey = process.env.API_KEY;
  
  // If no key is provided (public link sharing scenario), use fallback immediately.
  if (!apiKey || apiKey.includes("placeholder") || apiKey === "") {
    console.warn("API Key is missing. Using fallback analysis for public demo mode.");
    return getFallbackAnalysis(magnitude);
  }

  try {
    // 2. Initialize Gemini API with the provided key
    const ai = new GoogleGenAI({ apiKey: apiKey });
    
    const prompt = `
      Sen uzman bir inşaat mühendisisin. Bir deprem simülatöründe 9 katlı iki binayı karşılaştırıyoruz:
      1. Bina: Sabit tabanlı (geleneksel).
      2. Bina: BM Vizyon Konutları (Lead Rubber Bearing - LRB sismik izolatörlü).
      
      Simüle edilen deprem büyüklüğü: ${magnitude}.
      
      Lütfen bu büyüklükteki bir depremde:
      1. BM Vizyon Konutları'ndaki LRB izolatörünün nasıl hayat kurtardığını açıkla.
      2. Sabit tabanlı binada katlar arası esnemenin ve hasarın neden oluştuğunu, yıkılma riskini açıkla.
      3. İki bina arasındaki konfor ve güvenlik farkını özetle.
      
      Cevabı Türkçe, kısa, net maddeler halinde ver. Teknik terimleri halkın anlayacağı şekilde kullan.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || getFallbackAnalysis(magnitude);
  } catch (error) {
    console.error("Gemini API Error:", error);
    // If API quota exceeded or network error, fallback gracefully
    return getFallbackAnalysis(magnitude);
  }
};