export const findFAQ = (query, faqs) => {
    const lower = query.toLowerCase();

    return faqs.find((faq) =>
        faq.keywords.some((k) =>
            lower.includes(k.toLowerCase())
        )
    );
};

export const findProduct = (
    query,
    products
) => {
    const lower = query.toLowerCase();

    return products.find((product) =>
        product.keywords.some((k) =>
            lower.includes(k.toLowerCase())
        )
    );
};

export const detectBrandAndModel = (query, supportData) => {
    if (!supportData || supportData.length === 0) return { brand: null, model: null };
    const lower = query.toLowerCase();
    let detectedBrand = null;
    let detectedModel = null;

    if (lower.includes("sumitomo")) {
        detectedBrand = "Sumitomo";
    } else if (lower.includes("deviser")) {
        detectedBrand = "Deviser";
    }

    // Extract all unique models from supportData
    const models = Array.from(new Set(supportData.map(item => item.model).filter(Boolean)));
    // Sort models by length descending to match longer aliases first (e.g. "82C+" before "82C")
    models.sort((a, b) => b.length - a.length);

    for (const m of models) {
        const modelLower = m.toLowerCase();
        // Match model either as a whole word or bounded substring
        const regex = new RegExp(`\\b${modelLower.replace(/[-\+]/g, '\\$&')}\\b`, 'i');
        if (regex.test(lower) || lower.includes(modelLower)) {
            detectedModel = m;
            // If brand not set, get it from the matched row
            if (!detectedBrand) {
                const found = supportData.find(item => item.model === m);
                if (found) detectedBrand = found.brand;
            }
            break;
        }
    }

    return { brand: detectedBrand, model: detectedModel };
};

export const findSupportIssue = (
    query,
    supportData
) => {
    if (!supportData || supportData.length === 0) return null;

    const { brand, model } = detectBrandAndModel(query, supportData);
    const queryLower = query.toLowerCase();
    
    // Split user query into search terms (words of length >= 2)
    const queryWords = queryLower
        .replace(/[^a-z0-9]/g, " ")
        .split(/\s+/)
        .filter(w => w.length >= 2);

    let bestMatch = null;
    let bestScore = 0;

    // Filter by brand and model if detected
    const candidateData = supportData.filter(item => {
        if (brand && item.brand && item.brand.toLowerCase() !== brand.toLowerCase()) return false;
        if (model && item.model && item.model.toLowerCase() !== model.toLowerCase()) return false;
        return true;
    });

    // If candidate list is empty because of strict filter, fall back to all data
    const dataToSearch = candidateData.length > 0 ? candidateData : supportData;

    for (const item of dataToSearch) {
        let score = 0;

        // 1. Direct Model Match Bonus
        if (model && item.model && item.model.toLowerCase() === model.toLowerCase()) {
            score += 10;
        }
        
        // 2. Direct Brand Match Bonus
        if (brand && item.brand && item.brand.toLowerCase() === brand.toLowerCase()) {
            score += 3;
        }

        // 3. Symptom keywords match
        if (item.symptom_keywords) {
            const keywords = item.symptom_keywords
                .toLowerCase()
                .split(/[;,]/)
                .map(k => k.trim())
                .filter(Boolean);

            for (const kw of keywords) {
                if (queryLower.includes(kw)) {
                    // Exact keyword phrase match gets a big bonus
                    score += 15;
                } else {
                    // Check individual word matches inside keywords
                    const kwWords = kw.split(/\s+/).filter(w => w.length >= 2);
                    const intersection = kwWords.filter(w => queryWords.includes(w));
                    score += intersection.length * 2.5;
                }
            }
        }

        // 4. Issue group match
        if (item.issue_group) {
            const issueLower = item.issue_group.toLowerCase();
            if (queryLower.includes(issueLower)) {
                score += 8;
            } else {
                const issueWords = issueLower.split(/\s+/).filter(w => w.length >= 2);
                const intersection = issueWords.filter(w => queryWords.includes(w));
                score += intersection.length * 1.5;
            }
        }

        // 5. Bot problem option match
        if (item.bot_problem_option) {
            const optLower = item.bot_problem_option.toLowerCase();
            if (queryLower.includes(optLower)) {
                score += 8;
            } else {
                const optWords = optLower.split(/\s+/).filter(w => w.length >= 2);
                const intersection = optWords.filter(w => queryWords.includes(w));
                score += intersection.length * 1.5;
            }
        }

        if (score > bestScore) {
            bestScore = score;
            bestMatch = item;
        }
    }

    // Require a minimum matching score to prevent random matching
    return bestScore > 2 ? bestMatch : null;
};

export const generateReply = (
    query,
    faqs,
    products,
    supportData
) => {
    // 1. FAQ Match
    const faq = findFAQ(query, faqs);
    if (faq) {
        return {
            type: "text",
            text: faq.answer
        };
    }

    // 2. Product Match
    const product = findProduct(query, products);
    if (product) {
        return {
            type: "product",
            product: product
        };
    }

    // 3. Support Issue Match
    const support = findSupportIssue(query, supportData);
    if (support) {
        return `
🔧 Detected Issue:
${support.issue_group}

⚠️ Possible Cause:
${support.probable_cause}

📞 For proper inspection and technical support,
please connect with our service engineer:

https://wa.me/919811308000
    `;
    }

    // 4. Fallback
    return {
        type: "text",
        text: `Sorry, I couldn't find a specific troubleshooting solution or product details for your query. 

Please try rephrasing (e.g., "Z2C alignment error" or "s1v display issue"), or click below to connect with a support engineer.`
    };
};