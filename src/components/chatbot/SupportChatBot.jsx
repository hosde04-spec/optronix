import { useEffect, useState, useRef } from "react";
import Papa from "papaparse";
import products from "./products.json";
import faqs from "./faq.json";
import { generateReply } from "./utils";

// Dynamic style injector for smooth micro-animations and custom scrollbar
const injectStyles = () => {
    if (typeof window === "undefined") return;
    const styleId = "optronix-chatbot-styles";
    if (document.getElementById(styleId)) return;
    
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
        @keyframes chatbotSlideIn {
            from { opacity: 0; transform: translateY(24px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes chatbotPulse {
            0% { box-shadow: 0 0 0 0 rgba(167, 64, 45, 0.4); }
            70% { box-shadow: 0 0 0 12px rgba(167, 64, 45, 0); }
            100% { box-shadow: 0 0 0 0 rgba(167, 64, 45, 0); }
        }
        @keyframes chatbotFadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .chatbot-window {
            animation: chatbotSlideIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .chatbot-btn-pulse {
            animation: chatbotPulse 2s infinite;
        }
        .chatbot-message-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 10px;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            transition: all 0.2s ease-in-out;
            box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }
        .chatbot-message-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 14px rgba(0,0,0,0.06);
            border-color: #c44c38;
            background: #fef5f3;
        }
        .chatbot-chip-btn {
            background: #f1f5f9;
            color: #334155;
            border: 1px solid #e2e8f0;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease-in-out;
            outline: none;
            font-family: inherit;
        }
        .chatbot-chip-btn:hover {
            background: #A7402D;
            color: white;
            border-color: #A7402D;
        }
        .chatbot-chip-btn-small {
            background: #ffffff;
            color: #475569;
            border: 1px solid #e2e8f0;
            padding: 5px 9px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease-in-out;
            outline: none;
            font-family: inherit;
        }
        .chatbot-chip-btn-small:hover {
            background: #fce9e5;
            color: #A7402D;
            border-color: #fce9e5;
        }
        .chatbot-issue-btn {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 8px 10px;
            font-size: 11.5px;
            text-align: left;
            font-weight: 500;
            color: #334155;
            cursor: pointer;
            transition: all 0.15s ease-in-out;
            outline: none;
            font-family: inherit;
        }
        .chatbot-issue-btn:hover {
            background: #fce9e5;
            border-color: #c44c38;
            color: #A7402D;
        }
        .chatbot-custom-scroll::-webkit-scrollbar {
            width: 5px;
        }
        .chatbot-custom-scroll::-webkit-scrollbar-track {
            background: transparent;
        }
        .chatbot-custom-scroll::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 3px;
        }
        .chatbot-custom-scroll::-webkit-scrollbar-thumb:hover {
            background-color: #94a3b8;
        }
    `;
    document.head.appendChild(style);
};

// Custom parser to format bold markdown and markdown links into clean React nodes
const parseMessageText = (text) => {
    if (!text) return "";
    const parts = text.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);
    
    return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={idx} style={{ fontWeight: "700" }}>{part.slice(2, -2)}</strong>;
        }
        
        const mdLinkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
        if (mdLinkMatch) {
            return (
                <a 
                    key={idx} 
                    href={mdLinkMatch[2]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: "#A7402D", textDecoration: "underline", fontWeight: "600" }}
                >
                    {mdLinkMatch[1]}
                </a>
            );
        }
        
        return part;
    });
};

// Structured Support Diagnostic Card
const RenderSupportCard = ({ support }) => {
    const brandStr = support.brand || "Device";
    const modelStr = support.model || "";
    const issueGroupStr = support.issue_group || "Diagnostic Check";
    const probCauseStr = support.probable_cause || "No cause captured in database.";
    const confidenceStr = support.confidence || "Low";

    const getConfidenceColor = (conf) => {
        const c = conf.toLowerCase();
        if (c.includes("high")) return { bg: "#dcfce7", text: "#166534", label: "Verified Data" };
        if (c.includes("medium")) return { bg: "#fef3c7", text: "#92400e", label: "Highly Probable" };
        return { bg: "#f1f5f9", text: "#475569", label: "Suggested Path" };
    };

    const confStyle = getConfidenceColor(confidenceStr);

    const waText = encodeURIComponent(
        `Hi Optronix, I need service support for my ${brandStr} ${modelStr}.\n\n` +
        `• Issue Group: ${issueGroupStr}\n` +
        `• Option: ${support.bot_problem_option || 'General'}\n` +
        `• Cause: ${probCauseStr}\n\n` +
        `Please arrange service/inspection.`
    );
    const waUrl = `https://wa.me/919811308000?text=${waText}`;

    return (
        <div style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "14px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            maxWidth: "295px",
            fontSize: "13px",
            color: "#334155",
            lineHeight: "1.5",
            marginTop: "6px",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "6px" }}>
                <span style={{
                    background: "#fce9e5",
                    color: "#A7402D",
                    padding: "3px 8px",
                    borderRadius: "20px",
                    fontWeight: "700",
                    fontSize: "10px",
                    textTransform: "uppercase"
                }}>
                    ⚙️ {brandStr} {modelStr}
                </span>
                
                <span style={{
                    background: confStyle.bg,
                    color: confStyle.text,
                    padding: "3px 8px",
                    borderRadius: "20px",
                    fontWeight: "600",
                    fontSize: "10px"
                }}>
                    {confStyle.label}
                </span>
            </div>

            <div style={{ marginBottom: "10px" }}>
                <div style={{ fontWeight: "700", color: "#A7402D", marginBottom: "2px", fontSize: "10.5px", textTransform: "uppercase" }}>
                    🔧 Detected Issue
                </div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#0f172a" }}>
                    {issueGroupStr}
                </div>
            </div>

            <div style={{
                background: "#fffbeb",
                borderLeft: "3.5px solid #f59e0b",
                padding: "8px",
                borderRadius: "0 8px 8px 0",
                marginBottom: "12px"
            }}>
                <div style={{ fontWeight: "700", color: "#b45309", marginBottom: "2px", fontSize: "10.5px", textTransform: "uppercase" }}>
                    ⚠️ Possible Cause
                </div>
                <div style={{ fontSize: "12px", color: "#451a03" }}>{probCauseStr}</div>
            </div>

            <div style={{ margin: "12px 0 8px 0", fontSize: "12px", color: "#475569", fontWeight: "600", lineHeight: "1.4" }}>
                📞 For proper inspection and technical support, please connect with our service engineer:
            </div>

            <a 
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#25d366",
                    color: "white",
                    textDecoration: "none",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontWeight: "700",
                    fontSize: "12px",
                    textAlign: "center",
                    gap: "6px",
                    transition: "background 0.2s"
                }}
            >
                💬 Whatsapp us
            </a>
        </div>
    );
};

// Structured Product Details Card
const RenderProductCard = ({ product }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const waUrl = `https://wa.me/919811308000?text=${encodeURIComponent(
        `Hi Optronix Team, I am interested in purchasing/quote details for the ${product.name}.\n\nPlease share details.`
    )}`;

    return (
        <div style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "14px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            maxWidth: "295px",
            fontSize: "13px",
            color: "#334155",
            lineHeight: "1.5",
            marginTop: "6px",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <span style={{
                    background: "#fce9e5",
                    color: "#A7402D",
                    padding: "3px 8px",
                    borderRadius: "20px",
                    fontWeight: "700",
                    fontSize: "9px",
                    textTransform: "uppercase"
                }}>
                    📦 {product.category}
                </span>
            </div>

            <h4 style={{ margin: "0 0 6px 0", color: "#0f172a", fontSize: "14px", fontWeight: "700" }}>
                {product.name}
            </h4>

            <p style={{ margin: "0 0 10px 0", color: "#475569", fontSize: "12px" }}>
                {product.description}
            </p>

            {product.features && product.features.length > 0 && (
                <div style={{ marginBottom: "12px" }}>
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)}
                        style={{
                            background: "transparent",
                            border: "none",
                            padding: "0",
                            color: "#A7402D",
                            fontWeight: "700",
                            fontSize: "11px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            outline: "none"
                        }}
                    >
                        {isExpanded ? "🔽 Hide Key Features" : "▶️ Show Key Features"}
                    </button>

                    {isExpanded && (
                        <ul style={{ 
                            margin: "6px 0 0 0", 
                            paddingLeft: "14px", 
                            color: "#475569", 
                            fontSize: "11px",
                            listStyleType: "disc"
                        }}>
                            {product.features.slice(0, 5).map((feature, i) => (
                                <li key={i} style={{ marginBottom: "3px" }}>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <a 
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#A7402D",
                    color: "white",
                    textDecoration: "none",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontWeight: "700",
                    fontSize: "12px",
                    textAlign: "center",
                    gap: "6px",
                    transition: "background 0.2s"
                }}
            >
                ✉️ Request Pricing / Quote
            </a>
        </div>
    );
};

// Interactive Categories/Product Browser Widget
const RenderCatalog = ({ products }) => {
    const [selectedCategory, setSelectedCategory] = useState("all");
    const categories = ["all", "Sumitomo", "Deviser", "Optronix PON", "Optronix Fiber", "Optronix EDFA"];

    const filteredProducts = selectedCategory === "all" 
        ? products.slice(0, 10) 
        : products.filter(p => {
            if (p.category === selectedCategory) return true;
            if (selectedCategory === "Optronix PON" && p.category.includes("PON")) return true;
            if (selectedCategory === "Optronix Fiber" && p.category.includes("Fiber")) return true;
            if (selectedCategory === "Optronix EDFA" && p.category.includes("EDFA")) return true;
            return false;
        });

    return (
        <div style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "12px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
            maxWidth: "295px",
            fontSize: "12px",
            marginTop: "6px",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        }}>
            <div style={{ fontWeight: "700", color: "#1e293b", marginBottom: "6px" }}>📁 Browse Hardware Categories:</div>
            
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "10px" }}>
                {categories.map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                            background: selectedCategory === cat ? "#A7402D" : "#f1f5f9",
                            color: selectedCategory === cat ? "white" : "#475569",
                            border: "none",
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "9px",
                            fontWeight: "700",
                            cursor: "pointer",
                            outline: "none"
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "150px", overflowY: "auto", paddingRight: "4px" }} className="chatbot-custom-scroll">
                {filteredProducts.map((p, idx) => (
                    <div 
                        key={idx}
                        style={{
                            background: "#f8fafc",
                            border: "1px solid #edf2f7",
                            borderRadius: "8px",
                            padding: "6px 8px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}
                    >
                        <div style={{ maxWidth: "75%" }}>
                            <div style={{ fontWeight: "700", color: "#1e293b", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                            <div style={{ fontSize: "9px", color: "#64748b", marginTop: "1px" }}>{p.category}</div>
                        </div>
                        
                        <a 
                            href={`https://wa.me/919811308000?text=${encodeURIComponent('Hi Optronix, please share pricing and catalog sheet for ' + p.name)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                background: "#A7402D",
                                color: "white",
                                border: "none",
                                padding: "4px 8px",
                                borderRadius: "6px",
                                fontWeight: "700",
                                fontSize: "9px",
                                textDecoration: "none",
                                textAlign: "center"
                            }}
                        >
                            Quote
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default function SupportChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [supportData, setSupportData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Guided Wizard States
    const [wizardStep, setWizardStep] = useState(null); // 'brand' | 'model' | 'issue' | null
    const [wizardBrand, setWizardBrand] = useState(null);
    const [wizardModel, setWizardModel] = useState(null);

    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hello 👋 Welcome to Optronix Technical AI Support! \n\nHow can I help you keep your network equipment up and running today? Choose a query below or type your symptom directly.",
            showMenu: true
        },
    ]);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        injectStyles();
        setIsLoading(true);

        const deviserFile = "/Deviser_support_bot_knowledge.csv";
        const sumitomoFile = "/Sumitomo_support_bot_knowledge.csv";
        
        let loadedData = [];
        let completedLoads = 0;

        const handleComplete = (data) => {
            loadedData = [...loadedData, ...data];
            completedLoads++;
            if (completedLoads === 2) {
                // Filter out empty rows or headers parsed in between
                const cleanData = loadedData.filter(item => item.brand && item.model && item.issue_group);
                setSupportData(cleanData);
                setIsLoading(false);
            }
        };

        const loadCSVFile = (path) => {
            Papa.parse(path, {
                download: true,
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    handleComplete(results.data);
                },
                error: (err) => {
                    console.error(`Error loading CSV ${path}:`, err);
                    completedLoads++;
                    if (completedLoads === 2) {
                        setSupportData(loadedData);
                        setIsLoading(false);
                    }
                }
            });
        };

        loadCSVFile(deviserFile);
        loadCSVFile(sumitomoFile);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMsgText = input.trim();
        const userMessage = {
            sender: "user",
            text: userMsgText,
        };

        // Reset wizard state on direct text input to let search handle it
        setWizardStep(null);
        setWizardBrand(null);
        setWizardModel(null);

        const reply = generateReply(
            userMsgText,
            faqs,
            products,
            supportData
        );

        let botMessage = {
            sender: "bot",
            text: typeof reply === "string" ? reply : (reply.text || ""),
            payload: typeof reply === "object" ? reply : null
        };

        setMessages((prev) => [
            ...prev,
            userMessage,
            botMessage,
        ]);

        setInput("");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSend();
        }
    };

    // Wizard Event Handlers
    const handleSelectBrand = (brand) => {
        setWizardBrand(brand);
        setWizardStep('model');
        
        const userMsg = { sender: "user", text: `Diagnose a ${brand} machine` };
        const botMsg = { 
            sender: "bot", 
            text: `Understood. Please select your specific **${brand}** model:`,
        };
        setMessages(prev => [...prev, userMsg, botMsg]);
    };

    const handleSelectModel = (model) => {
        setWizardModel(model);
        setWizardStep('issue');
        
        const userMsg = { sender: "user", text: `Model: ${model}` };
        const botMsg = { 
            sender: "bot", 
            text: `Got it. Here are the common service anomalies logged for **${wizardBrand} ${model}**. Select the matching symptom option:`,
        };
        setMessages(prev => [...prev, userMsg, botMsg]);
    };

    const handleSelectIssue = (supportItem) => {
        setWizardStep(null);
        setWizardBrand(null);
        setWizardModel(null);
        
        const label = supportItem.bot_problem_option || supportItem.issue_group || "Symptom Diagnostic Check";
        const userMsg = { sender: "user", text: `Troubleshoot: ${label}` };
        const botMsg = { 
            sender: "bot", 
            text: `Diagnostic run completed. Here is the official troubleshooting solution & repair path from Optronix support:`,
            payload: {
                type: "support",
                support: supportItem
            }
        };
        setMessages(prev => [...prev, userMsg, botMsg]);
    };

    // Reset Flow
    const handleReset = () => {
        setWizardStep(null);
        setWizardBrand(null);
        setWizardModel(null);
        setMessages([
            {
                sender: "bot",
                text: "Optronix Service Assistant reset successfully. \n\nHow can I help you today? Select an option or type your machine symptoms below.",
                showMenu: true
            }
        ]);
    };

    const renderWizardMenu = () => {
        if (isLoading) {
            return (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 10px", gap: "10px" }}>
                    <div style={{
                        width: "20px",
                        height: "20px",
                        border: "2px solid #e2e8f0",
                        borderTop: "2px solid #A7402D",
                        borderRadius: "50%",
                        animation: "chatbotPulse 1s infinite linear"
                    }}></div>
                    <div style={{ color: "#64748b", fontSize: "11px", fontWeight: "600" }}>Loading diagnostic database...</div>
                </div>
            );
        }

        if (wizardStep === 'brand') {
            return (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #edf2f7", margin: "10px 0" }}>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#475569" }}>Select Machine Brand:</div>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => handleSelectBrand('Sumitomo')} className="chatbot-chip-btn">🇯🇵 Sumitomo</button>
                        <button onClick={() => handleSelectBrand('Deviser')} className="chatbot-chip-btn">🇺🇸 Deviser</button>
                    </div>
                </div>
            );
        }

        if (wizardStep === 'model') {
            const models = Array.from(
                new Set(
                    supportData
                        .filter(item => item.brand === wizardBrand && item.model)
                        .map(item => item.model)
                )
            );

            return (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #edf2f7", margin: "10px 0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: "#475569" }}>Select {wizardBrand} Model:</div>
                        <button onClick={() => setWizardStep('brand')} style={{ background: "transparent", border: "none", color: "#A7402D", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}>⬅️ Brand</button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", maxHeight: "100px", overflowY: "auto", paddingRight: "4px" }} className="chatbot-custom-scroll">
                        {models.map(m => (
                            <button key={m} onClick={() => handleSelectModel(m)} className="chatbot-chip-btn-small">{m}</button>
                        ))}
                    </div>
                </div>
            );
        }

        if (wizardStep === 'issue') {
            const issues = supportData.filter(item => item.brand === wizardBrand && item.model === wizardModel);

            return (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "10px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #edf2f7", margin: "10px 0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: "#475569" }}>Select Anomalous Symptom:</div>
                        <button onClick={() => setWizardStep('model')} style={{ background: "transparent", border: "none", color: "#A7402D", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}>⬅️ Model</button>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "140px", overflowY: "auto", paddingRight: "4px" }} className="chatbot-custom-scroll">
                        {issues.map((item, idx) => {
                            const label = item.bot_problem_option || item.issue_group || "General diagnostic request";
                            return (
                                <button key={idx} onClick={() => handleSelectIssue(item)} className="chatbot-issue-btn">🔍 {label}</button>
                            );
                        })}
                    </div>
                </div>
            );
        }

        // Show Main Hub Options
        return (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", margin: "14px 0" }}>
                <div style={{ fontSize: "10px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px" }}>
                    ⚡ Guided Technical Support
                </div>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <button onClick={() => setWizardStep('brand')} className="chatbot-message-card">
                        <div style={{ fontSize: "20px", marginBottom: "4px" }}>🔧</div>
                        <div style={{ fontWeight: "700", fontSize: "12px", color: "#0f172a" }}>Diagnostic Wizard</div>
                        <div style={{ fontSize: "9.5px", color: "#64748b", marginTop: "2px" }}>Resolve system anomalies</div>
                    </button>
                    
                    <button 
                        onClick={() => {
                            const userMsg = { sender: "user", text: "Browse product categories" };
                            const botMsg = { 
                                sender: "bot", 
                                text: "Select a hardware category below to browse high-precision fiber solutions, OLTs, EDFAs, and drop cables:",
                                payload: { type: "catalog" }
                            };
                            setMessages(prev => [...prev, userMsg, botMsg]);
                        }} 
                        className="chatbot-message-card"
                    >
                        <div style={{ fontSize: "20px", marginBottom: "4px" }}>📦</div>
                        <div style={{ fontWeight: "700", fontSize: "12px", color: "#0f172a" }}>Browse Catalog</div>
                        <div style={{ fontSize: "9.5px", color: "#64748b", marginTop: "2px" }}>Find specifications & quote</div>
                    </button>

                    <button 
                        onClick={() => {
                            const userMsg = { sender: "user", text: "FAQ Quick Guide" };
                            const botMsg = { 
                                sender: "bot", 
                                text: "💡 **Optronix Fast Answers Guide:**\n\n• **Getting Pricing:** Simply search for your product model (e.g. 'S1V' or 'CE0416M') or open the product details card and click **Request Pricing** to draft a WhatsApp quote request!\n• **Service Center Support:** We repair and calibrate all Sumitomo and Deviser systems directly from our service hubs.\n• **Offline CSV Diagnostics:** This bot parses live data from Deviser & Sumitomo knowledge graphs to troubleshoot machine errors.",
                                payload: { type: "text" }
                            };
                            setMessages(prev => [...prev, userMsg, botMsg]);
                        }} 
                        className="chatbot-message-card"
                    >
                        <div style={{ fontSize: "20px", marginBottom: "4px" }}>❓</div>
                        <div style={{ fontWeight: "700", fontSize: "12px", color: "#0f172a" }}>Technical F.A.Q.</div>
                        <div style={{ fontSize: "9.5px", color: "#64748b", marginTop: "2px" }}>Quick system guide</div>
                    </button>

                    <a 
                        href="https://wa.me/919811308000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chatbot-message-card"
                        style={{ textDecoration: "none" }}
                    >
                        <div style={{ fontSize: "20px", marginBottom: "4px" }}>💬</div>
                        <div style={{ fontWeight: "700", fontSize: "12px", color: "#0f172a" }}>WhatsApp Support</div>
                        <div style={{ fontSize: "9.5px", color: "#64748b", marginTop: "2px" }}>Direct chat with engineers</div>
                    </a>
                </div>
            </div>
        );
    };

    return (
        <>
            {/* Premium Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="chatbot-btn-pulse"
                style={{
                    position: "fixed",
                    bottom: "28px",
                    right: "28px",
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    border: "none",
                    background: "linear-gradient(135deg, #c44c38 0%, #A7402D 100%)",
                    color: "white",
                    fontSize: "24px",
                    cursor: "pointer",
                    zIndex: 99999,
                    boxShadow: "0 8px 24px rgba(167, 64, 45, 0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                }}
            >
                {isOpen ? (
                    <span style={{ transform: "rotate(90deg)", transition: "transform 0.2s", display: "inline-block" }}>✖️</span>
                ) : (
                    <span>💬</span>
                )}
                {/* Glowing Active Status Tag */}
                <div style={{
                    position: "absolute",
                    top: "1px",
                    right: "1px",
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    background: "#22c55e",
                    border: "2px solid #A7402D"
                }}></div>
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div
                    className="chatbot-window"
                    style={{
                        position: "fixed",
                        right: "28px",
                        bottom: "100px",
                        width: "360px",
                        height: "530px",
                        background: "rgba(255, 255, 255, 0.95)",
                        backdropFilter: "blur(12px)",
                        border: "1px solid rgba(226, 232, 240, 0.8)",
                        borderRadius: "20px",
                        overflow: "hidden",
                        boxShadow: "0 12px 32px -4px rgba(15, 23, 42, 0.15), 0 4px 12px -2px rgba(15, 23, 42, 0.08)",
                        display: "flex",
                        flexDirection: "column",
                        zIndex: 9999,
                        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            background: "linear-gradient(135deg, #c44c38 0%, #A7402D 100%)",
                            color: "white",
                            padding: "16px 20px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            {/* Visual Logo Ring */}
                            <div style={{
                                width: "30px",
                                height: "30px",
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #fce9e5, #ffffff)",
                                color: "#A7402D",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "800",
                                fontSize: "13px"
                            }}>
                                OX
                            </div>
                            <div>
                                <div style={{ fontWeight: "700", fontSize: "14px", letterSpacing: "0.2px" }}>Optronix AI Assistant</div>
                                <div style={{ fontSize: "10px", color: "#4ade80", display: "flex", alignItems: "center", gap: "4px", marginTop: "1px" }}>
                                    <span style={{ width: "6px", height: "6px", background: "#22c55e", borderRadius: "50%" }}></span>
                                    Technical Service Hub
                                </div>
                            </div>
                        </div>

                        {/* Reset / Clean Button */}
                        <button 
                            onClick={handleReset}
                            style={{
                                background: "rgba(255,255,255,0.1)",
                                border: "none",
                                color: "#cbd5e1",
                                padding: "4px 8px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: "600",
                                cursor: "pointer",
                                transition: "all 0.2s"
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = "rgba(255,255,255,0.2)";
                                e.currentTarget.style.color = "#ffffff";
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                                e.currentTarget.style.color = "#cbd5e1";
                            }}
                        >
                            Reset Bot
                        </button>
                    </div>

                    {/* Message Area */}
                    <div
                        className="chatbot-custom-scroll"
                        style={{
                            flex: 1,
                            overflowY: "auto",
                            padding: "16px",
                            background: "#f8fafc",
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px"
                        }}
                    >
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                style={{
                                    textAlign: msg.sender === "user" ? "right" : "left",
                                    animation: "chatbotFadeIn 0.3s ease-out forwards"
                                }}
                            >
                                <div
                                    style={{
                                        display: "inline-block",
                                        background: msg.sender === "user" ? "linear-gradient(135deg, #c44c38 0%, #A7402D 100%)" : "#ffffff",
                                        color: msg.sender === "user" ? "#ffffff" : "#1e293b",
                                        padding: "10px 14px",
                                        borderRadius: msg.sender === "user" ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                                        maxWidth: "85%",
                                        boxShadow: msg.sender === "user" 
                                            ? "0 4px 10px rgba(167, 64, 45, 0.2)" 
                                            : "0 2px 6px rgba(15,23,42,0.03)",
                                        border: msg.sender === "user" ? "none" : "1px solid #e2e8f0",
                                        fontSize: "13px",
                                        lineHeight: "1.5",
                                        whiteSpace: "pre-line",
                                        textAlign: "left"
                                    }}
                                >
                                    {parseMessageText(msg.text)}

                                    {/* Handle Custom Wizard Main Menu inside Bot's First Welcome Message */}
                                    {msg.showMenu && renderWizardMenu()}

                                    {/* Payload Dynamic Renderers */}
                                    {msg.payload && msg.payload.type === "support" && (
                                        <RenderSupportCard support={msg.payload.support} />
                                    )}

                                    {msg.payload && msg.payload.type === "product" && (
                                        <RenderProductCard product={msg.payload.product} />
                                    )}

                                    {msg.payload && msg.payload.type === "catalog" && (
                                        <RenderCatalog products={products} />
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Handle Wizard Steps (rendered as small floating options right above the input bar) */}
                    {(wizardStep === 'brand' || wizardStep === 'model' || wizardStep === 'issue') && (
                        <div style={{ background: "#ffffff", borderTop: "1px solid #f1f5f9", padding: "6px 12px" }}>
                            {renderWizardMenu()}
                        </div>
                    )}

                    {/* Input Panel */}
                    <div
                        style={{
                            display: "flex",
                            borderTop: "1px solid #e2e8f0",
                            background: "white",
                            padding: "6px"
                        }}
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={isLoading ? "Loading knowledge graph..." : "Ask: 'Z2C Alignment Error'..."}
                            disabled={isLoading}
                            style={{
                                flex: 1,
                                border: "none",
                                padding: "12px",
                                outline: "none",
                                fontSize: "13px",
                                background: "#f8fafc",
                                borderRadius: "8px"
                            }}
                        />

                        <button
                            onClick={handleSend}
                            disabled={isLoading}
                            style={{
                                background: "#A7402D",
                                color: "white",
                                border: "none",
                                padding: "0 18px",
                                cursor: "pointer",
                                fontWeight: "700",
                                fontSize: "13px",
                                borderRadius: "8px",
                                marginLeft: "6px",
                                transition: "all 0.2s"
                            }}
                        >
                            Send
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}