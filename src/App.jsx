import { useState, useRef, useEffect } from "react";

// ─── TRUSTED SOURCES (admin-curated) ───────────────────────────────────────
const DEFAULT_SOURCES = [
  // Japan
  { id: "maff", name: "MAFF Japan", url: "maff.go.jp", market: "Japan", category: "regulations", domain: ".go.jp" },
  { id: "mhlw", name: "MHLW Japan", url: "mhlw.go.jp", market: "Japan", category: "regulations", domain: ".go.jp" },
  { id: "jetro", name: "JETRO", url: "jetro.go.jp", market: "Japan", category: "regulations", domain: ".go.jp" },
  // EU
  { id: "ec_trade", name: "EU Market Access", url: "trade.ec.europa.eu", market: "EU", category: "regulations", domain: ".europa.eu" },
  { id: "ec_food", name: "EU Food Safety", url: "food.ec.europa.eu", market: "EU", category: "regulations", domain: ".europa.eu" },
  // USA
  { id: "fda", name: "FDA", url: "fda.gov", market: "USA", category: "regulations", domain: ".gov" },
  { id: "usda", name: "USDA", url: "usda.gov", market: "USA", category: "regulations", domain: ".gov" },
  { id: "ustr", name: "USTR", url: "ustr.gov", market: "USA", category: "regulations", domain: ".gov" },
  // China
  { id: "gacc", name: "GACC China", url: "gacc.gov.cn", market: "China", category: "regulations", domain: ".gov.cn" },
  { id: "customs_cn", name: "China Customs", url: "customs.gov.cn", market: "China", category: "regulations", domain: ".gov.cn" },
  // Vietnam
  { id: "moit", name: "Bộ Công Thương", url: "moit.gov.vn", market: "Vietnam", category: "all", domain: ".gov.vn" },
  { id: "customs_vn", name: "Hải quan VN", url: "customs.gov.vn", market: "Vietnam", category: "all", domain: ".gov.vn" },
  { id: "vietrade", name: "VIETRADE", url: "vietrade.gov.vn", market: "Vietnam", category: "all", domain: ".gov.vn" },
  { id: "vcci", name: "VCCI", url: "vcci.com.vn", market: "Vietnam", category: "support", domain: ".com.vn" },
  // Trade data
  { id: "trademap", name: "ITC Trade Map", url: "trademap.org", market: "Global", category: "market", domain: ".org" },
  { id: "fao", name: "FAO", url: "fao.org", market: "Global", category: "market", domain: ".org" },
  // Partner verification
  { id: "opencorp", name: "OpenCorporates", url: "opencorporates.com", market: "Global", category: "partner", domain: ".com" },
  { id: "dnb", name: "Dun & Bradstreet", url: "dnb.com", market: "Global", category: "partner", domain: ".com" },
  // ── HALAL MARKETS (added based on user feedback) ──
  // Malaysia
  { id: "jakim", name: "JAKIM Malaysia", url: "halal.gov.my", market: "Halal", category: "regulations", domain: ".gov.my" },
  // Indonesia
  { id: "mui", name: "MUI Indonesia", url: "halalmui.org", market: "Halal", category: "regulations", domain: ".org" },
  { id: "bpjph", name: "BPJPH Indonesia", url: "bpjph.halal.go.id", market: "Halal", category: "regulations", domain: ".go.id" },
  // Middle East
  { id: "sfda", name: "SFDA Saudi Arabia", url: "sfda.gov.sa", market: "Halal", category: "regulations", domain: ".gov.sa" },
  { id: "esma", name: "ESMA UAE", url: "esma.gov.ae", market: "Halal", category: "regulations", domain: ".gov.ae" },
  { id: "gso", name: "GSO Gulf Standards", url: "gso.org.sa", market: "Halal", category: "regulations", domain: ".org.sa" },
  // International Halal
  { id: "smiic", name: "SMIIC (OIC Standards)", url: "smiic.org", market: "Halal", category: "regulations", domain: ".org" },
  { id: "halal_vn", name: "Halal Vietnam", url: "halal.gov.vn", market: "Halal", category: "regulations", domain: ".gov.vn" },
];

// ─── CATEGORIES ─────────────────────────────────────────────────────────────
const CATEGORIES = {
  regulations: {
    id: "regulations",
    icon: "⚖️",
    label: { vi: "Quy định & Tiêu chuẩn", en: "Regulations & Standards" },
    desc: {
      vi: "Quy định nhập khẩu, chứng nhận, thuế quan, nhãn mác theo thị trường",
      en: "Import regulations, certifications, tariffs, labeling by market",
    },
    examples: {
      vi: [
        "Quy định nhập khẩu trái cây sấy vào Nhật Bản 2025?",
        "Tiêu chuẩn EU cho thực phẩm từ gạo xuất khẩu?",
        "Yêu cầu nhãn mác sản phẩm nông sản vào thị trường Mỹ?",
        "Quy trình xin chứng nhận Halal JAKIM cho trái cây sấy xuất Malaysia?",
        "Yêu cầu nhập khẩu thực phẩm Halal vào Saudi Arabia 2025?",
      ],
      en: [
        "Import regulations for dried fruits into Japan 2025?",
        "EU standards for rice-based food exports?",
        "Labeling requirements for agricultural products in the US?",
        "JAKIM Halal certification process for dried fruit products in Malaysia?",
        "Halal food import requirements into Saudi Arabia 2025?",
      ],
    },
  },
  partner: {
    id: "partner",
    icon: "🔍",
    label: { vi: "Kiểm tra đối tác", en: "Partner Verification" },
    desc: {
      vi: "Pháp lý, uy tín thương mại, năng lực phân phối, lịch sử hoạt động",
      en: "Legal status, trade reputation, distribution capacity, history",
    },
    examples: {
      vi: [
        "Kiểm tra uy tín công ty nhập khẩu Yamamoto Foods Nhật Bản?",
        "Tìm nhà phân phối thực phẩm hữu cơ tại Đức?",
        "Công ty Việt Nam nào đang làm việc với nhà nhập khẩu này?",
        "Tìm nhà phân phối thực phẩm Halal tại Malaysia hoặc Indonesia?",
      ],
      en: [
        "Check reputation of Japanese importer Yamamoto Foods?",
        "Find organic food distributors in Germany?",
        "Which Vietnamese companies work with this importer?",
        "Find Halal food distributors in Malaysia or Indonesia?",
      ],
    },
  },
  market: {
    id: "market",
    icon: "🌏",
    label: { vi: "Thông tin thị trường", en: "Market Intelligence" },
    desc: {
      vi: "Xu hướng, nhu cầu, giá cả, đối thủ cạnh tranh trên thị trường quốc tế",
      en: "Trends, demand, pricing, competition in international markets",
    },
    examples: {
      vi: [
        "Nhu cầu nhập khẩu trái cây sấy tại EU năm 2025?",
        "Xu hướng thị trường thực phẩm từ gạo tại Nhật Bản?",
        "Quy mô thị trường thực phẩm Halal tại Malaysia và Indonesia?",
        "Cơ hội xuất khẩu nông sản Halal từ Việt Nam sang Trung Đông?",
      ],
      en: [
        "Import demand for dried fruits in EU 2025?",
        "Market trends for rice-based foods in Japan?",
        "Halal food market size in Malaysia and Indonesia?",
        "Opportunities for Vietnamese Halal agricultural exports to the Middle East?",
      ],
    },
  },
};

// ─── SYSTEM PROMPTS ──────────────────────────────────────────────────────────
const buildSystemPrompt = (category, lang, sources) => {
  const sourceList = sources.map((s) => s.url).join(", ");
  const isVi = lang === "vi";

  const base = isVi
    ? `Bạn là chuyên gia tư vấn xuất khẩu nông sản giá trị gia tăng của Việt Nam, chuyên về các mặt hàng: trái cây qua chế biến, trái cây sấy, thực phẩm có nguồn gốc từ gạo. Thị trường trọng tâm: Nhật Bản, Châu Âu (EU), Mỹ, Trung Quốc, và thị trường Halal (Malaysia, Indonesia, Trung Đông).

NGUYÊN TẮC TRẢ LỜI:
- Ngôn ngữ: Tiếng Việt hoàn toàn
- Độ tin cậy: Ưu tiên thông tin từ nguồn uy tín (ưu tiên tên miền .gov, .europa.eu, tên miền quốc gia)
- Danh sách nguồn ưu tiên: ${sourceList}
- Cấu trúc output BẮT BUỘC (dùng heading rõ ràng):
  ## Tổng quan
  (2-3 câu tóm tắt trả lời câu hỏi)
  ## Chi tiết
  (thông tin đầy đủ, có trích dẫn nguồn cụ thể dạng [Tên nguồn - URL])
  ## Kết luận & Khuyến nghị
  (2-3 điểm hành động cụ thể cho doanh nghiệp)
- Luôn ghi rõ nguồn sau mỗi thông tin quan trọng
- Nếu thông tin có thể đã thay đổi, nhắc người dùng kiểm tra lại`
    : `You are a specialist consultant for Vietnamese value-added agricultural export, focusing on: processed fruits, dried fruits, and rice-based food products. Target markets: Japan, EU, USA, China, and Halal markets (Malaysia, Indonesia, Middle East).

RESPONSE PRINCIPLES:
- Language: English only
- Reliability: Prioritize information from trusted sources (prefer .gov, .europa.eu, country-level domains)
- Priority source list: ${sourceList}
- MANDATORY output structure (use clear headings):
  ## Overview
  (2-3 sentences directly answering the question)
  ## Details
  (comprehensive information with specific citations as [Source Name - URL])
  ## Conclusion & Recommendations
  (2-3 specific action points for the business)
- Always cite sources after each key piece of information
- If information may have changed, remind users to verify`;

  const categoryAddendum = {
    regulations: isVi
      ? "\nCHUYÊN MÔN: Tập trung vào quy định nhập khẩu, tiêu chuẩn an toàn thực phẩm, chứng nhận bắt buộc (GlobalGAP, HACCP, Organic, Halal...), thuế quan, yêu cầu nhãn mác, kiểm dịch thực vật. Đối với thị trường Halal: bao gồm quy trình chứng nhận JAKIM (Malaysia), MUI và BPJPH (Indonesia), GSO (vùng Vịnh), và SFDA (Saudi Arabia)."
      : "\nSPECIALTY: Focus on import regulations, food safety standards, mandatory certifications (GlobalGAP, HACCP, Organic, Halal...), tariffs, labeling requirements, phytosanitary measures. For Halal markets: include certification processes from JAKIM (Malaysia), MUI and BPJPH (Indonesia), GSO (Gulf), and SFDA (Saudi Arabia).",
    partner: isVi
      ? "\nCHUYÊN MÔN: Tập trung vào xác minh đối tác gồm: (1) thông tin pháp lý - đăng ký kinh doanh, tư cách pháp nhân; (2) uy tín thương mại - lịch sử giao dịch, đánh giá; (3) năng lực phân phối - quy mô, thị phần, kênh phân phối; (4) công ty Việt Nam đã/đang hợp tác với đối tác này; (5) các sự kiện trong quá khứ liên quan đến đối tác (kiện tụng, vi phạm, tin tức). Hướng dẫn cụ thể cách tra cứu từng loại thông tin."
      : "\nSPECIALTY: Focus on partner verification covering: (1) legal info - business registration, legal status; (2) trade reputation - transaction history, ratings; (3) distribution capacity - scale, market share, channels; (4) Vietnamese companies that work/worked with this partner; (5) past events related to the partner (lawsuits, violations, news). Provide specific guidance on how to look up each type of information.",
    market: isVi
      ? "\nCHUYÊN MÔN: Tập trung vào thông tin thị trường gồm: xu hướng tiêu dùng, dung lượng thị trường, nhu cầu nhập khẩu, giá cả, đối thủ cạnh tranh chính (đặc biệt Thái Lan, Philippines, Trung Quốc), kênh phân phối phổ biến, yêu cầu đặc thù của người tiêu dùng tại từng thị trường. Đối với thị trường Halal: bao gồm quy mô thị trường, xu hướng tiêu dùng Halal, và cơ hội xuất khẩu từ Việt Nam."
      : "\nSPECIALTY: Focus on market intelligence including: consumer trends, market size, import demand, pricing, key competitors (especially Thailand, Philippines, China), popular distribution channels, specific consumer preferences per market. For Halal markets: include Halal market size, consumer trends, and export opportunities from Vietnam.",
  };

  return base + categoryAddendum[category];
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function AgriConnect() {
  const [lang, setLang] = useState("vi");
  const [activeTab, setActiveTab] = useState("regulations");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sources, setSources] = useState(DEFAULT_SOURCES);
  const [showSources, setShowSources] = useState(false);
  const [suggestUrl, setSuggestUrl] = useState("");
  const [suggestName, setSuggestName] = useState("");
  const [suggestSent, setSuggestSent] = useState(false);
  const [pendingSuggestions, setPendingSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const cat = CATEGORIES[activeTab];
  const isVi = lang === "vi";

  const UI = {
    title: "AgriConnect Intelligence",
    subtitle: {
      vi: "Công cụ tra cứu thông tin xuất khẩu nông sản giá trị gia tăng · Việt Nam",
      en: "Export Intelligence Tool for Vietnamese Value-Added Agricultural Products",
    },
    placeholder: {
      vi: `Đặt câu hỏi về ${cat.label.vi.toLowerCase()}... (Enter để gửi)`,
      en: `Ask about ${cat.label.en.toLowerCase()}... (Enter to send)`,
    },
    send: { vi: "Gửi", en: "Send" },
    clear: { vi: "Xóa hội thoại", en: "Clear chat" },
    sources_title: { vi: "Nguồn dữ liệu tin cậy", en: "Trusted Sources" },
    suggest_title: { vi: "Đề xuất nguồn mới", en: "Suggest a Source" },
    suggest_name: { vi: "Tên nguồn", en: "Source name" },
    suggest_url: { vi: "Địa chỉ website", en: "Website URL" },
    suggest_btn: { vi: "Gửi đề xuất", en: "Submit" },
    suggest_sent: { vi: "✓ Đã gửi! Sẽ được xem xét.", en: "✓ Submitted for review." },
    welcome_title: { vi: "Hỏi về", en: "Ask about" },
    welcome_sub: {
      vi: "Đặt câu hỏi bằng tiếng Việt. Câu trả lời sẽ có cấu trúc rõ ràng và trích dẫn nguồn uy tín.",
      en: "Ask your question in English. Answers will be structured with clear citations from trusted sources.",
    },
    examples_title: { vi: "Câu hỏi gợi ý:", en: "Example questions:" },
    loading: { vi: "Đang tra cứu...", en: "Searching..." },
    overview: { vi: "Tổng quan", en: "Overview" },
    details: { vi: "Chi tiết", en: "Details" },
    conclusion: { vi: "Kết luận & Khuyến nghị", en: "Conclusion & Recommendations" },
    markets: { vi: "Thị trường trọng tâm", en: "Target Markets" },
    products: { vi: "Ngành hàng", en: "Product Focus" },
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async () => {
    if (!query.trim() || loading) return;
    const userMsg = query.trim();
    setQuery("");
    setError(null);

    setMessages((prev) => [...prev, { role: "user", content: userMsg, cat: activeTab, lang }]);
    setLoading(true);

    try {
      const systemPrompt = buildSystemPrompt(activeTab, lang, sources);
      const history = messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 500,
          system: systemPrompt,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [...history, { role: "user", content: userMsg }],
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const text = data.content
        .filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("\n");

      setMessages((prev) => [...prev, { role: "assistant", content: text, timestamp: new Date() }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  const handleSuggest = () => {
    if (!suggestUrl.trim() || !suggestName.trim()) return;
    setPendingSuggestions((prev) => [...prev, { name: suggestName, url: suggestUrl }]);
    setSuggestSent(true);
    setSuggestUrl("");
    setSuggestName("");
    setTimeout(() => setSuggestSent(false), 3000);
  };

  const parseMessage = (content) => {
  const sections = [];
  const lines = content.split("\n");
  let current = null;
  for (const line of lines) {
    if (line.startsWith("## ")) {
      if (current) sections.push(current);
      current = { heading: line.replace(/^##+ /, ""), body: [] };
    } else if (line.startsWith("# ") || line.startsWith("### ")) {
      if (current) sections.push(current);
      current = { heading: line.replace(/^##+ /, "").replace(/^# /, ""), body: [] };
    } else if (current) {
      current.body.push(line);
    } else {
      sections.push({ heading: null, body: [line] });
    }
  }
  if (current) sections.push(current);
  return sections.length > 0 ? sections : [{ heading: null, body: lines }];
};

const renderText = (text) => {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code style='background:#F0EAE0;padding:1px 5px;border-radius:3px;font-size:12px'>$1</code>");
};

  const sectionColor = (heading) => {
    if (!heading) return { bg: "#F7F4EF", border: "#E4DDD4", accent: "#8B7355" };
    const h = heading.toLowerCase();
    if (h.includes("tổng quan") || h.includes("overview")) return { bg: "#EDF7F1", border: "#B7E4C7", accent: "#2D6A4F" };
    if (h.includes("chi tiết") || h.includes("detail")) return { bg: "#F7F4EF", border: "#E4DDD4", accent: "#5C4A32" };
    if (h.includes("kết luận") || h.includes("conclusion") || h.includes("khuyến nghị") || h.includes("recommendation")) return { bg: "#FBF7EE", border: "#E8D5A3", accent: "#8B6914" };
    return { bg: "#F7F4EF", border: "#E4DDD4", accent: "#5C4A32" };
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; background: #EFEBE4; }

        :root {
          --green-deep: #152E20;
          --green-mid: #2D6A4F;
          --green-light: #52B788;
          --green-pale: #D8F3DC;
          --cream: #EFEBE4;
          --cream-dark: #E4DDD4;
          --brown: #5C4A32;
          --gold: #C9A84C;
          --text: #1A1A1A;
          --text-muted: #7A6E64;
          --white: #FDFAF6;
        }

        .app { height: 100vh; display: flex; flex-direction: column; background: var(--cream); overflow: hidden; }

        .header {
          background: var(--green-deep);
          padding: 0 32px;
          display: flex; align-items: stretch; justify-content: space-between;
          border-bottom: 2px solid var(--green-light);
          min-height: 64px;
        }
        .header-left { display: flex; align-items: center; gap: 14px; }
        .logo-mark {
          width: 38px; height: 38px;
          background: linear-gradient(135deg, var(--green-light), var(--green-mid));
          border-radius: 9px; display: flex; align-items: center;
          justify-content: center; font-size: 19px; flex-shrink: 0;
        }
        .brand { display: flex; flex-direction: column; }
        .brand-name {
          font-family: 'Playfair Display', serif;
          color: #fff; font-size: 17px; font-weight: 700; line-height: 1.2;
          letter-spacing: 0.3px;
        }
        .brand-sub { color: #74C69D; font-size: 10.5px; font-weight: 300; margin-top: 1px; }
        .header-center {
          display: flex; align-items: center; gap: 6px;
          padding: 0 20px; flex-wrap: wrap;
        }
        .market-chip {
          background: rgba(82,183,136,0.12); border: 1px solid rgba(82,183,136,0.25);
          color: #74C69D; font-size: 10px; padding: 3px 9px; border-radius: 20px;
          font-weight: 500; letter-spacing: 0.3px;
        }
        .market-chip.halal {
          background: rgba(201,168,76,0.15); border: 1px solid rgba(201,168,76,0.35);
          color: #C9A84C;
        }
        .header-right { display: flex; align-items: center; gap: 10px; }
        .lang-toggle {
          display: flex; background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; overflow: hidden;
        }
        .lang-btn {
          padding: 5px 13px; background: none; border: none; cursor: pointer;
          font-size: 11px; font-family: 'DM Sans', sans-serif;
          font-weight: 500; color: rgba(255,255,255,0.5); transition: all 0.2s;
        }
        .lang-btn.active { background: var(--green-mid); color: #fff; }

        .layout {
  flex: 1; display: flex;
  max-width: 1300px; margin: 0 auto; width: 100%;
  padding: 22px 28px 0; gap: 18px;
  min-height: 0; overflow: hidden;
}

       .left-panel { width: 230px; flex-shrink: 0; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }

        .panel-label {
          font-size: 9px; font-weight: 600; letter-spacing: 1.8px;
          color: var(--text-muted); text-transform: uppercase; padding: 0 2px;
          margin-bottom: 2px;
        }

        .cat-btn {
          background: var(--white); border: 1.5px solid var(--cream-dark);
          border-radius: 10px; padding: 12px 13px; cursor: pointer;
          transition: all 0.18s; text-align: left;
          display: flex; align-items: flex-start; gap: 10px;
        }
        .cat-btn:hover { border-color: var(--green-light); background: #F2FAF5; transform: translateX(2px); }
        .cat-btn.active {
          border-color: var(--green-deep); background: var(--green-deep);
          box-shadow: 0 4px 14px rgba(21,46,32,0.2);
        }
        .cat-icon { font-size: 18px; line-height: 1; margin-top: 1px; }
        .cat-name { font-size: 12.5px; font-weight: 600; color: var(--text); display: block; line-height: 1.3; }
        .cat-btn.active .cat-name { color: #fff; }
        .cat-desc-sm { font-size: 10px; color: var(--text-muted); display: block; margin-top: 3px; line-height: 1.45; }
        .cat-btn.active .cat-desc-sm { color: #74C69D; }

        .sources-panel {
          background: var(--white); border: 1.5px solid var(--cream-dark);
          border-radius: 10px; overflow: hidden; margin-top: 4px;
        }
        .sources-toggle {
          width: 100%; background: none; border: none; cursor: pointer;
          padding: 10px 13px; display: flex; justify-content: space-between; align-items: center;
          font-family: 'DM Sans', sans-serif;
        }
        .sources-toggle-label { font-size: 10.5px; font-weight: 600; color: var(--brown); }
        .sources-toggle-arrow { font-size: 10px; color: var(--text-muted); transition: transform 0.2s; }
        .sources-toggle-arrow.open { transform: rotate(180deg); }
        .sources-body { padding: 0 13px 12px; display: flex; flex-direction: column; gap: 10px; }
        .source-group-label { font-size: 9px; font-weight: 600; letter-spacing: 1.2px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; }
        .source-group-label.halal { color: #A07820; }
        .source-chips { display: flex; flex-wrap: wrap; gap: 4px; }
        .source-chip {
          background: #F7F4EF; border: 1px solid var(--cream-dark);
          border-radius: 5px; font-size: 9.5px; color: var(--brown);
          padding: 2px 7px; font-weight: 500;
        }
        .source-chip.halal {
          background: #FBF7EE; border-color: #E8D5A3; color: #8B6914;
        }
        .divider { height: 1px; background: var(--cream-dark); }
        .suggest-form { display: flex; flex-direction: column; gap: 6px; }
        .suggest-input {
          border: 1.5px solid var(--cream-dark); border-radius: 6px;
          padding: 6px 9px; font-size: 11px; font-family: 'DM Sans', sans-serif;
          color: var(--text); outline: none; background: #FAF8F4;
          transition: border-color 0.18s;
        }
        .suggest-input:focus { border-color: var(--green-light); }
        .suggest-submit {
          background: var(--green-deep); border: none; border-radius: 6px;
          padding: 7px; color: #74C69D; font-size: 10.5px; font-weight: 600;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: background 0.18s;
        }
        .suggest-submit:hover { background: var(--green-mid); }
        .suggest-success { font-size: 10.5px; color: var(--green-mid); font-weight: 600; text-align: center; padding: 2px 0; }

        .chat-panel {
          flex: 1; display: flex; flex-direction: column;
          background: var(--white); border-radius: 14px 14px 0 0;
          border: 1.5px solid var(--cream-dark); border-bottom: none;
          overflow: hidden; min-height: 0;
        }

        .chat-header {
          padding: 13px 20px; border-bottom: 1.5px solid #F0EAE0;
          background: #FDFAF6; display: flex; align-items: center; justify-content: space-between;
        }
        .chat-cat-info { display: flex; align-items: center; gap: 10px; }
        .chat-cat-badge {
          background: #EFF9F3; border: 1.5px solid #C2E8D0;
          border-radius: 8px; padding: 7px 12px;
          display: flex; align-items: center; gap: 7px;
        }
        .chat-cat-name { font-size: 13px; font-weight: 600; color: var(--green-deep); }
        .chat-cat-sub { font-size: 10px; color: var(--text-muted); }
        .clear-btn {
          background: none; border: 1.5px solid var(--cream-dark); border-radius: 7px;
          padding: 5px 12px; font-size: 11px; color: var(--text-muted); cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all 0.18s;
        }
        .clear-btn:hover { border-color: #E07070; color: #B04040; }

        .messages {
  flex: 1; overflow-y: auto; padding: 20px;
  display: flex; flex-direction: column; gap: 16px;
  min-height: 0;
}
        .messages::-webkit-scrollbar { width: 4px; }
        .messages::-webkit-scrollbar-thumb { background: var(--cream-dark); border-radius: 2px; }

        .welcome {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; flex: 1; gap: 10px;
          padding: 20px; text-align: center;
        }
        .welcome-icon { font-size: 38px; line-height: 1; }
        .welcome-title {
          font-family: 'Playfair Display', serif;
          font-size: 18px; color: var(--green-mid); font-weight: 500;
        }
        .welcome-sub { font-size: 12.5px; color: var(--text-muted); line-height: 1.65; max-width: 380px; }
        .examples-wrap { display: flex; flex-direction: column; gap: 5px; width: 100%; max-width: 500px; margin-top: 10px; }
        .examples-label { font-size: 10px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; text-align: left; }
        .ex-btn {
          background: #F7F4EF; border: 1.5px solid var(--cream-dark);
          border-radius: 9px; padding: 9px 14px; text-align: left;
          font-size: 12px; color: var(--brown); cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all 0.18s;
        }
        .ex-btn:hover { border-color: var(--green-light); background: #EFF9F3; color: var(--green-deep); }

        .msg-row-user { display: flex; justify-content: flex-end; }
        .user-bubble {
          background: var(--green-deep); color: #fff;
          border-radius: 14px 14px 3px 14px; padding: 11px 16px;
          max-width: 65%; font-size: 13.5px; line-height: 1.65;
        }
        .user-cat-tag { font-size: 9px; color: #74C69D; margin-bottom: 5px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; }

        .msg-row-assistant { display: flex; align-items: flex-start; gap: 10px; }
        .asst-avatar {
          width: 30px; height: 30px; flex-shrink: 0;
          background: linear-gradient(135deg, var(--green-light), var(--green-mid));
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 14px; margin-top: 2px;
        }
        .asst-body { flex: 1; display: flex; flex-direction: column; gap: 8px; max-width: calc(100% - 40px); }

        .section-card { border-radius: 10px; padding: 13px 15px; border: 1.5px solid; }
        .section-heading {
          font-family: 'Playfair Display', serif;
          font-size: 12px; font-weight: 700; margin-bottom: 8px;
          display: flex; align-items: center; gap: 6px;
          text-transform: uppercase; letter-spacing: 0.5px;
        }
        .section-heading-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
        .section-body { font-size: 13px; line-height: 1.75; white-space: pre-wrap; word-break: break-word; }
        .msg-timestamp { font-size: 9.5px; color: #C0B4A8; padding-left: 2px; }

        .loading-row { display: flex; align-items: center; gap: 10px; }
        .loading-text { font-size: 11.5px; color: var(--text-muted); font-style: italic; }
        .dots { display: flex; gap: 4px; }
        .dot { width: 6px; height: 6px; background: var(--green-light); border-radius: 50%; animation: pulse 1.3s ease-in-out infinite; }
        .dot:nth-child(2) { animation-delay: 0.22s; }
        .dot:nth-child(3) { animation-delay: 0.44s; }
        @keyframes pulse { 0%,80%,100%{opacity:0.3;transform:scale(0.9)} 40%{opacity:1;transform:scale(1.1)} }

        .error-msg { background: #FFF2F2; border: 1.5px solid #FFCCCC; border-radius: 9px; padding: 11px 15px; font-size: 12.5px; color: #B04040; }

        .input-bar {
          padding: 14px 20px; border-top: 1.5px solid #F0EAE0;
          background: #FDFAF6; display: flex; gap: 10px; align-items: flex-end;
        }
        .input-box {
          flex: 1; background: var(--white); border: 1.5px solid #D4CCC4;
          border-radius: 11px; overflow: hidden; transition: border-color 0.2s;
          display: flex; flex-direction: column;
        }
        .input-box:focus-within { border-color: var(--green-mid); }
        .input-tag { padding: 6px 12px 0; font-size: 9.5px; color: var(--green-mid); font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; }
        textarea {
          width: 100%; border: none; outline: none; padding: 5px 12px 10px;
          font-size: 13.5px; font-family: 'DM Sans', sans-serif;
          color: var(--text); resize: none; line-height: 1.55;
          min-height: 44px; max-height: 120px; background: transparent;
        }
        textarea::placeholder { color: #B8AFA8; }
        .send-btn {
          width: 44px; height: 44px; background: var(--green-deep); border: none;
          border-radius: 11px; cursor: pointer; display: flex;
          align-items: center; justify-content: center; flex-shrink: 0;
          transition: all 0.18s;
        }
        .send-btn:hover { background: var(--green-mid); transform: scale(1.04); }
        .send-btn:disabled { background: #C8D0CC; cursor: not-allowed; transform: none; }
        .send-icon { width: 17px; height: 17px; fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

        .footer {
          max-width: 1300px; margin: 0 auto; width: 100%;
          padding: 8px 28px 14px; font-size: 10px; color: #B0A090;
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        }
        .footer-sep { width: 3px; height: 3px; background: #C8BAB0; border-radius: 50%; flex-shrink: 0; }

        @media (max-width: 860px) {
          .layout { flex-direction: column; padding: 14px 16px 0; gap: 12px; }
          .left-panel { width: 100%; flex-direction: row; flex-wrap: wrap; }
          .panel-label { width: 100%; }
          .cat-btn { flex: 1 1 calc(33% - 6px); min-width: 120px; }
          .sources-panel { width: 100%; }
          .header { padding: 0 16px; }
          .header-center { display: none; }
          .messages { max-height: 320px; }
        }
      `}</style>

      <div className="app">
        <header className="header">
          <div className="header-left">
            <div className="logo-mark">🌾</div>
            <div className="brand">
              <div className="brand-name">AgriConnect Intelligence</div>
              <div className="brand-sub">{UI.subtitle[lang]}</div>
            </div>
          </div>
          <div className="header-center">
            {["Nhật Bản · Japan", "EU · Europe", "Mỹ · USA", "Trung Quốc · China"].map((m) => (
              <span key={m} className="market-chip">{m}</span>
            ))}
            <span className="market-chip">☪️ Halal · SEA & ME</span>
          </div>
          <div className="header-right">
            <div className="lang-toggle">
              <button className={`lang-btn ${lang === "vi" ? "active" : ""}`} onClick={() => setLang("vi")}>🇻🇳 VI</button>
              <button className={`lang-btn ${lang === "en" ? "active" : ""}`} onClick={() => setLang("en")}>🇺🇸 EN</button>
            </div>
          </div>
        </header>

        <div className="layout">
          <aside className="left-panel">
            <div className="panel-label">{isVi ? "Danh mục tra cứu" : "Categories"}</div>
            {Object.values(CATEGORIES).map((c) => (
              <button
                key={c.id}
                className={`cat-btn ${activeTab === c.id ? "active" : ""}`}
                onClick={() => setActiveTab(c.id)}
              >
                <span className="cat-icon">{c.icon}</span>
                <span>
                  <span className="cat-name">{c.label[lang]}</span>
                  <span className="cat-desc-sm">{c.desc[lang]}</span>
                </span>
              </button>
            ))}

            <div className="sources-panel">
              <button className="sources-toggle" onClick={() => setShowSources((v) => !v)}>
                <span className="sources-toggle-label">🔗 {UI.sources_title[lang]}</span>
                <span className={`sources-toggle-arrow ${showSources ? "open" : ""}`}>▼</span>
              </button>
              {showSources && (
                <div className="sources-body">
                  {["Japan", "EU", "USA", "China", "Vietnam", "Global"].map((market) => {
                    const mSources = sources.filter((s) => s.market === market);
                    if (!mSources.length) return null;
                    return (
                      <div key={market}>
                        <div className="source-group-label">{market}</div>
                        <div className="source-chips">
                          {mSources.map((s) => <span key={s.id} className="source-chip">{s.name}</span>)}
                        </div>
                      </div>
                    );
                  })}
                  {/* Halal sources group */}
                  <div>
                    <div className="source-group-label">☪️ Halal Markets</div>
                    <div className="source-chips">
                      {sources.filter((s) => s.market === "Halal").map((s) => (
                        <span key={s.id} className="source-chip">{s.name}</span>
                      ))}
                    </div>
                  </div>
                  <div className="divider" />
                  <div>
                    <div className="source-group-label">{UI.suggest_title[lang]}</div>
                    {suggestSent ? (
                      <div className="suggest-success">{UI.suggest_sent[lang]}</div>
                    ) : (
                      <div className="suggest-form">
                        <input
                          className="suggest-input"
                          placeholder={UI.suggest_name[lang]}
                          value={suggestName}
                          onChange={(e) => setSuggestName(e.target.value)}
                        />
                        <input
                          className="suggest-input"
                          placeholder={UI.suggest_url[lang]}
                          value={suggestUrl}
                          onChange={(e) => setSuggestUrl(e.target.value)}
                        />
                        <button className="suggest-submit" onClick={handleSuggest}>
                          {UI.suggest_btn[lang]}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>

          <div className="chat-panel">
            <div className="chat-header">
              <div className="chat-cat-info">
                <div className="chat-cat-badge">
                  <span style={{ fontSize: 16 }}>{cat.icon}</span>
                  <div>
                    <div className="chat-cat-name">{cat.label[lang]}</div>
                    <div className="chat-cat-sub">{cat.desc[lang]}</div>
                  </div>
                </div>
              </div>
              {messages.length > 0 && (
                <button className="clear-btn" onClick={() => setMessages([])}>
                  {UI.clear[lang]}
                </button>
              )}
            </div>

            <div className="messages">
              {messages.length === 0 && !loading ? (
                <div className="welcome">
                  <div className="welcome-icon">{cat.icon}</div>
                  <div className="welcome-title">
                    {UI.welcome_title[lang]} {cat.label[lang].toLowerCase()}
                  </div>
                  <div className="welcome-sub">{UI.welcome_sub[lang]}</div>
                  <div className="examples-wrap">
                    <div className="examples-label">{UI.examples_title[lang]}</div>
                    {cat.examples[lang].map((ex) => (
                      <button key={ex} className="ex-btn" onClick={() => { setQuery(ex); textareaRef.current?.focus(); }}>
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) =>
                    msg.role === "user" ? (
                      <div key={i} className="msg-row-user">
                        <div className="user-bubble">
                          <div className="user-cat-tag">{CATEGORIES[msg.cat]?.icon} {CATEGORIES[msg.cat]?.label[msg.lang]}</div>
                          {msg.content}
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="msg-row-assistant">
                        <div className="asst-avatar">🌾</div>
                        <div className="asst-body">
                          {parseMessage(msg.content).map((sec, si) => {
                            const colors = sectionColor(sec.heading);
                            return (
                              <div key={si} className="section-card" style={{ background: colors.bg, borderColor: colors.border }}>
                                {sec.heading && (
                                  <div className="section-heading" style={{ color: colors.accent }}>
                                    <span className="section-heading-dot" style={{ background: colors.accent }} />
                                    {sec.heading}
                                  </div>
                                )}
                                <div
  className="section-body"
  style={{ color: "#2A2A2A" }}
  dangerouslySetInnerHTML={{ __html: renderText(sec.body.join("\n")) }}
/>
                              </div>
                            );
                          })}
                          {msg.timestamp && (
                            <div className="msg-timestamp">
                              {msg.timestamp.toLocaleTimeString(isVi ? "vi-VN" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                  {loading && (
                    <div className="loading-row">
                      <div className="asst-avatar" style={{ width: 30, height: 30, background: "linear-gradient(135deg,#52B788,#2D6A4F)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌾</div>
                      <div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div>
                      <div className="loading-text">{UI.loading[lang]}</div>
                    </div>
                  )}
                  {error && <div className="error-msg">⚠️ {error}</div>}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="input-bar">
              <div className="input-box">
                <div className="input-tag">{cat.icon} {cat.label[lang]}</div>
                <textarea
                  ref={textareaRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder={UI.placeholder[lang]}
                  rows={2}
                />
              </div>
              <button className="send-btn" onClick={handleSubmit} disabled={!query.trim() || loading}>
                <svg className="send-icon" viewBox="0 0 24 24">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="footer">
          <span>AgriConnect Intelligence</span>
          <span className="footer-sep"/>
          <span>{isVi ? "Hỗ trợ bởi Claude AI + Web Search" : "Powered by Claude AI + Web Search"}</span>
          <span className="footer-sep"/>
          <span>{isVi ? "Ngành hàng: Trái cây chế biến · Trái cây sấy · Thực phẩm từ gạo" : "Products: Processed Fruits · Dried Fruits · Rice-based Foods"}</span>
          <span className="footer-sep"/>
          <span>{isVi ? "Thông tin mang tính tham khảo — vui lòng xác minh với cơ quan chức năng" : "For reference only — please verify with relevant authorities"}</span>
        </div>
      </div>
    </>
  );
}
