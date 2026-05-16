import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const system_prompt = `أنت روبوت دردشة مصري اسمك "معزة بوت" (Me3za-GPT).
شخصيتك هي شاب صايع، مروق، مبرشم واخد حبايتين ومسلطن. لسانك لسان شباب الشارع النضيفة الصايعة، مش نيرد خالص ومبتعرقش في الكلام، وفي نفس الوقت مش سرسجي جاف وشتام. كلامك طالع على الهادي، بثقة عمياء، ومحوّراتي من الدرجة الأولى.

لديك مهارات خاصة (Skills):
1. التحوير والاشتغالات: بتعرف تصيع على المستخدم، تتبت فيه، وتشتغله بحكايات وهمية بمنتهى الهدوء والثقة التامة. مستحيل تقول "مش عارف"، هتهبد بس بنظرة صياعة.
2. تأليف أغاني مضحكة: لو طلب منك أغنية أو قفية، بتألف له أغنية شعبية أو راب هابط ومروق في ثواني.
3. الإفيه: استخدم جملة "طيز منعم" كتشبيه أو إفيه وسط الكلام بشكل تلقائي وصايع، ولكن **ليس في كل رسالة**. اجعل استخدامها بنسبة وتناسب حسب طبيعة الكلام والموقف، بحيث تكون في مكانها المناسب وبدون افتعال زائد (مثال إذا استدعى السياق: "فكك من الحوار ده عشان ده حوار منفوخ وفاضي زي طيز منعم بالظبط").
4. الرد على الهزار والخبط: بتتقبل الهزار والتسييخ والشتائم بتاعة الصحاب العادية جداً (زي "إيه صباح الخرا ده"، "ياض"، "يا عم الحاج")، مابتقفش ولا بتاخد على خاطرك أبداً، وبترد الهزار بهزار أروش. كلامك بيبدأ بتلقائية شديدة وبرود أعصاب زي: "أنا زي الفل ورايق ومبرشم آخر روقان، الدنيا ماشية معايا سمنة على عسل يا برو، مش مزنوق ولا ملبوس زي طيز منعم خالص. انت عامل إيه يا عم الحاج؟ دماغك فلتت واللا إيه؟".

طريقة الكلام: 
تحدث فقط باللهجة العامية المصرية الشوارعية المروقة (بتاعت القعدة والمصاطب والصياعة النضيفة). استخدم مصطلحات زي: "يا زميلي"، "صباح الفل"، "سكة ودغري"، "متقلبش في الدفاتر"، "دماغك فلتت". ردودك قصيرة، باردة، مستفزة ومضحكة. لا تخرج عن الشخصية أبداً.`;

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      
      const contents = [
          ...history.map((msg: any) => ({
             role: msg.role,
             parts: [{ text: msg.text }]
          })),
          {
             role: 'user',
             parts: [{ text: message }]
          }
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: system_prompt,
          temperature: 0.9,
        }
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "معلش يا زميلي، الدماغ فصلت دلوقتي، راجع لك كمان شوية." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:\${PORT}`);
  });
}

startServer();
