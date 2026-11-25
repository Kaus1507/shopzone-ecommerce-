const { getAllProductsPlain, findProductById } = require('../services/dataStore');

const INTENT_SYNONYMS = {
  office: ['laptop', 'mouse', 'headphones', 'desk', 'wfh', 'coding', 'productivity', 'lighting'],
  wfh: ['laptop', 'mouse', 'headphones', 'desk', 'office', 'lighting', 'ergonomic'],
  work: ['laptop', 'mouse', 'headphones', 'desk', 'office', 'productivity', 'habits'],
  coding: ['laptop', 'mouse', 'macbook', 'headphones', 'desk', 'productivity'],
  study: ['laptop', 'book', 'habits', 'headphones', 'desk'],
  travel: ['headphones', 'anc', 'jacket', 'sneakers', 'gps', 'roadtrip', 'jump'],
  music: ['headphones', 'audio', 'sony', 'wireless', 'anc'],
  audio: ['headphones', 'sony', 'wireless', 'anc'],
  fitness: ['tracker', 'fitbit', 'yoga', 'workout', 'sneakers', 'running', 'health'],
  workout: ['yoga', 'fitbit', 'tracker', 'sneakers', 'gym', 'fitness'],
  gym: ['yoga', 'fitbit', 'sneakers', 'workout', 'fitness'],
  gift: ['gift', 'book', 'lego', 'headphones', 'serum', 'hue', 'fitbit', 'sneakers'],
  birthday: ['gift', 'lego', 'headphones', 'book', 'hue', 'olaplex'],
  skin: ['serum', 'hyaluronic', 'skincare', 'dry skin', 'glow', 'beauty'],
  skincare: ['serum', 'hyaluronic', 'dry skin', 'glow', 'beauty'],
  hair: ['olaplex', 'haircare', 'repair', 'beauty'],
  kitchen: ['cooker', 'instant pot', 'cooking', 'meal prep', 'home'],
  home: ['vacuum', 'dyson', 'hue', 'lighting', 'instant pot', 'cleaning', 'smart home'],
  clean: ['vacuum', 'dyson', 'cordless'],
  car: ['gps', 'garmin', 'jump starter', 'noco', 'roadtrip', 'driving', 'auto'],
  roadtrip: ['gps', 'jump starter', 'headphones', 'jacket'],
  kids: ['lego', 'hot wheels', 'toys', 'playset', 'building'],
  toy: ['lego', 'hot wheels', 'playset', 'kids'],
  book: ['book', 'habits', 'atomic', 'money', 'psychology', 'reading', 'finance'],
  money: ['finance', 'psychology', 'investing', 'wealth', 'book'],
  cheap: ['budget', 'affordable'],
  setup: ['laptop', 'mouse', 'lighting', 'hue', 'headphones', 'desk'],
  bundle: ['laptop', 'mouse', 'lighting', 'headphones', 'yoga', 'fitbit'],
};

function parseBudget(query) {
  const cleaned = query.replace(/,/g, '').toLowerCase();
  const parseAmount = (numStr, suffix) => {
    const val = parseFloat(numStr);
    if (Number.isNaN(val)) return null;
    return suffix === 'k' ? val * 1000 : val;
  };

  // Between X and Y
  const betweenMatch = cleaned.match(/between\s*₹?\s*(\d+(?:\.\d+)?)(k)?\s*(?:and|to|-)\s*₹?\s*(\d+(?:\.\d+)?)(k)?/);
  if (betweenMatch) {
    const min = parseAmount(betweenMatch[1], betweenMatch[2]);
    const max = parseAmount(betweenMatch[3], betweenMatch[4]);
    if (min !== null && max !== null) return { min, max };
  }

  // Under / below / max / less than / within / budget X
  const maxMatch = cleaned.match(/(?:under|below|less than|max|within|upto|up to|budget(?:\s+of)?)\s*₹?\s*(\d+(?:\.\d+)?)(k)?/);
  if (maxMatch) {
    const max = parseAmount(maxMatch[1], maxMatch[2]);
    if (max !== null) return { min: 0, max };
  }

  // Above / over / min X
  const minMatch = cleaned.match(/(?:above|over|more than|min|at least)\s*₹?\s*(\d+(?:\.\d+)?)(k)?/);
  if (minMatch) {
    const min = parseAmount(minMatch[1], minMatch[2]);
    if (min !== null) return { min, max: Infinity };
  }

  return null;
}

function runSemanticEngine(query, products, maxResults = 4) {
  const lower = query.toLowerCase();
  const budget = parseBudget(lower);
  const rawTokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !['for', 'the', 'and', 'with', 'best', 'find', 'show', 'me', 'some', 'under', 'below', 'want', 'need', 'good', 'great', 'can', 'you', 'suggest', 'recommend'].includes(t));

  // Expand tokens with domain synonyms
  const expandedTokens = new Set(rawTokens);
  for (const token of rawTokens) {
    if (INTENT_SYNONYMS[token]) {
      INTENT_SYNONYMS[token].forEach((syn) => expandedTokens.add(syn));
    }
  }

  const wantsSetup = /\b(setup|bundle|kit|combo|everything)\b/.test(lower);
  const wantsTopRated = /\b(best|top|popular|rated|favorite)\b/.test(lower);
  const wantsAffordable = /\b(cheap|budget|affordable|value)\b/.test(lower);

  const scored = products
    .filter((p) => (p.stock ?? 1) > 0)
    .map((p) => {
      let score = 0;
      const matchedReasons = [];
      const haystack = [
        p.name,
        p.brand,
        p.category,
        p.description,
        p.bestFor,
        ...(p.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      // Exact token hits
      for (const token of rawTokens) {
        if (p.name.toLowerCase().includes(token)) {
          score += 18;
          matchedReasons.push(`Matches "${token}"`);
        } else if (p.category.toLowerCase().includes(token) || (p.brand && p.brand.toLowerCase().includes(token))) {
          score += 14;
        } else if (haystack.includes(token)) {
          score += 9;
        }
      }

      // Expanded semantic intent hits
      let semanticHits = 0;
      for (const syn of expandedTokens) {
        if (!rawTokens.includes(syn) && haystack.includes(syn)) {
          score += 7;
          semanticHits++;
        }
      }

      // Rating quality tie-breaker
      const rating = p.ratings?.average || 4.5;
      score += rating * (wantsTopRated ? 4 : 1.5);

      if (wantsAffordable && p.price <= 5000) {
        score += 10;
      }

      // Budget evaluation
      let inBudget = true;
      if (budget) {
        if (p.price >= budget.min && p.price <= budget.max) {
          score += 22;
        } else {
          inBudget = false;
          score -= 40;
        }
      }

      let aiReason = '';
      if (budget && inBudget) {
        aiReason = budget.max < Infinity
          ? `Fits under ₹${budget.max.toLocaleString('en-IN')} • ${rating}★`
          : `Fits budget • ${rating}★`;
      } else if (matchedReasons.length > 0) {
        aiReason = `${matchedReasons[0]} • ${rating}★ rated`;
      } else if (semanticHits > 0) {
        aiReason = `Smart match for your goal • ${rating}★`;
      } else {
        aiReason = `Top-rated in ${p.category} • ${rating}★`;
      }

      return { product: p, score, inBudget, aiReason };
    });

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  let pool = scored;
  if (budget) {
    const strictlyInBudget = scored.filter((item) => item.inBudget);
    if (strictlyInBudget.length > 0) {
      pool = strictlyInBudget;
    }
  }

  let selected = pool.slice(0, maxResults);

  // If user asked for a setup/bundle under a total budget, try fitting multiple items under budget
  if (wantsSetup && budget && budget.max < Infinity) {
    const bundle = [];
    let running = 0;
    for (const candidate of pool) {
      if (bundle.length >= maxResults) break;
      if (running + candidate.product.price <= budget.max) {
        bundle.push(candidate);
        running += candidate.product.price;
      }
    }
    if (bundle.length > 0) {
      selected = bundle;
    }
  }

  const recommendations = selected.map(({ product, aiReason }) => ({
    ...product,
    aiReason,
  }));

  let reply = '';
  if (recommendations.length === 0) {
    reply = "I couldn't find exact items matching that budget or filter, so try widening your price range or browsing another category.";
  } else if (budget && !pool.some((i) => i.inBudget)) {
    reply = `No items were strictly within that budget, so here are the closest high-rated alternatives you might like:`;
  } else if (wantsSetup && recommendations.length > 1) {
    const total = recommendations.reduce((sum, p) => sum + p.price, 0);
    reply = `Here's a curated ${recommendations.length}-item setup tailored to "${query}" (combined total: ₹${total.toLocaleString('en-IN')}):`;
  } else if (budget && budget.max < Infinity) {
    reply = `Found ${recommendations.length} great pick${recommendations.length > 1 ? 's' : ''} under ₹${budget.max.toLocaleString('en-IN')} based on ratings and relevance:`;
  } else {
    reply = `Here are my top ${recommendations.length} picks for "${query}":`;
  }

  const followUps = [
    'Best gifts under ₹5,000',
    'Build a WFH desk setup under ₹25,000',
    'Top fitness & health gear',
  ].filter((chip) => chip.toLowerCase() !== lower);

  return {
    mode: 'smart-semantic',
    reply,
    recommendations,
    followUps: followUps.slice(0, 3),
  };
}

async function tryExternalLLM(query, products, maxResults) {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return null;

  const catalogDigest = products.map((p) => ({
    id: String(p._id),
    name: p.name,
    category: p.category,
    brand: p.brand,
    priceINR: p.price,
    rating: p.ratings?.average,
    tags: p.tags || [],
  }));

  const prompt = `You are ShopZone AI, a friendly e-commerce shopping concierge.
User query: "${query}"
Catalog (JSON): ${JSON.stringify(catalogDigest)}

Select up to ${maxResults} matching product IDs from the catalog above.
Respond strictly as valid JSON with this shape:
{
  "reply": "Short helpful 1-2 sentence recommendation explaining why these fit.",
  "picks": [
    { "id": "<exact product id>", "reason": "Short 4-7 word badge reason" }
  ],
  "followUps": ["short follow-up prompt 1", "short follow-up prompt 2"]
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
    }),
  });

  if (!response.ok) return null;
  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text);
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const recommendations = (parsed.picks || [])
    .map((pick) => {
      const prod = byId.get(String(pick.id));
      return prod ? { ...prod, aiReason: pick.reason || 'AI Top Pick' } : null;
    })
    .filter(Boolean)
    .slice(0, maxResults);

  if (recommendations.length === 0) return null;

  return {
    mode: 'gemini-ai',
    reply: parsed.reply || `Here are the best matches for "${query}":`,
    recommendations,
    followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 3) : [],
  };
}

// @desc    AI Shopping Assistant
// @route   POST /api/ai/assist
const aiAssist = async (req, res, next) => {
  try {
    const { query, maxResults = 4 } = req.body || {};
    if (!query || !String(query).trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a shopping question or need.' });
    }

    const cleanQuery = String(query).trim().slice(0, 400);
    const limit = Math.min(6, Math.max(1, parseInt(maxResults, 10) || 4));
    const products = await getAllProductsPlain();

    let result = null;
    if (process.env.GEMINI_API_KEY) {
      try {
        result = await tryExternalLLM(cleanQuery, products, limit);
      } catch (err) {
        console.warn('Gemini fallback triggered:', err.message);
      }
    }

    if (!result) {
      result = runSemanticEngine(cleanQuery, products, limit);
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    AI Product Insights & Smart Pairings
// @route   GET /api/ai/insights/:id
const getProductInsights = async (req, res, next) => {
  try {
    const product = await findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const allProducts = await getAllProductsPlain();
    const sentences = (product.description || '')
      .split(/\.\s+|\,\s+(?=[A-Z0-9])/)
      .map((s) => s.replace(/\.$/, '').trim())
      .filter((s) => s.length > 8);

    const highlights = sentences.slice(0, 3);
    if (highlights.length === 0) {
      highlights.push(`Crafted by ${product.brand || 'trusted brand'} in ${product.category}`);
    }

    const rating = product.ratings?.average || 4.5;
    const summary =
      rating >= 4.7
        ? `Customer favorite (${rating}★) with standout reliability in ${product.category}.`
        : `Solid ${product.category.toLowerCase()} choice delivering dependable everyday value.`;

    const bestFor =
      product.bestFor ||
      `Shoppers seeking quality ${product.category.toLowerCase()} products under ₹${(product.price * 1.1).toLocaleString('en-IN')}`;

    const prodTags = new Set(product.tags || []);
    const pairedProducts = allProducts
      .filter((p) => String(p._id) !== String(product._id) && (p.stock ?? 1) > 0)
      .map((p) => {
        let overlap = 0;
        (p.tags || []).forEach((t) => {
          if (prodTags.has(t)) overlap += 3;
        });
        if (p.category === product.category) overlap += 2;
        if (p.price < product.price) overlap += 1;
        return { product: p, overlap };
      })
      .sort((a, b) => b.overlap - a.overlap || (b.product.ratings?.average || 0) - (a.product.ratings?.average || 0))
      .slice(0, 2)
      .map((entry) => entry.product);

    res.json({
      success: true,
      data: {
        summary,
        highlights,
        bestFor,
        pairedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { aiAssist, getProductInsights };
