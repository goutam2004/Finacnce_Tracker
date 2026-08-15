export const categorizeExpense = async (description) => {
  try {
    // Rule-based categorization as fallback
    const desc = description.toLowerCase();

    // Food keywords
    if (
      desc.match(
        /zomato|swiggy|domino|pizza|restaurant|food|breakfast|lunch|dinner|cafe|coffee|starbucks|mcdonald|kfc|burger/,
      )
    ) {
      return "Food";
    }

    // Transport keywords
    if (
      desc.match(
        /uber|ola|taxi|cab|metro|bus|train|petrol|diesel|fuel|parking|rapido|auto/,
      )
    ) {
      return "Transport";
    }

    // Shopping keywords
    if (
      desc.match(
        /amazon|flipkart|myntra|shopping|mall|store|purchase|buy|cloth|shoe|dress|shirt/,
      )
    ) {
      return "Shopping";
    }

    // Bills keywords
    if (
      desc.match(
        /electricity|water|gas|bill|rent|internet|wifi|broadband|recharge|postpaid|prepaid|netflix|spotify|prime/,
      )
    ) {
      return "Bills";
    }

    // Entertainment keywords
    if (
      desc.match(
        /movie|cinema|theater|concert|game|entertainment|bookmyshow|netflix|hotstar|prime video/,
      )
    ) {
      return "Entertainment";
    }

    // Health keywords
    if (
      desc.match(
        /doctor|hospital|medicine|pharmacy|medical|health|clinic|apollo|practo|lab test/,
      )
    ) {
      return "Health";
    }

    // Education keywords
    if (
      desc.match(
        /course|book|education|tuition|school|college|university|udemy|coursera|class/,
      )
    ) {
      return "Education";
    }

    // Investment keywords
    if (
      desc.match(
        /invest|stock|mutual fund|sip|insurance|policy|fd|fixed deposit/,
      )
    ) {
      return "Investment";
    }

    return "Other";
  } catch (error) {
    console.error("Error categorizing expense:", error);
    return "Other";
  }
};

export const scanBill = async (
    imageBuffer,
    genAI
) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType: "image/jpeg",
      },
    };

    const prompt =
      'You are a bill/receipt scanning assistant. Extract the following information from the bill image: vendor name, total amount, date, and items. Return in JSON format: {"vendor": "name", "amount": 0.0, "date": "YYYY-MM-DD", "items": "description"}. If you can\'t find something, use null.';

    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text().trim();

    let cleanText = responseText;
    if (cleanText.startsWith("```json")) cleanText = cleanText.substring(7);
    if (cleanText.endsWith("```")) cleanText = cleanText.slice(0, -3);

    const data = JSON.parse(cleanText.trim());
    const description = data.items || data.vendor || "Scanned expense";
    const category = await categorizeExpense(description);

    return {
      description,
      amount: parseFloat(data.amount || 0),
      category,
      vendor: data.vendor,
      date: data.date,
    };
  } catch (error) {
    console.error("Error scanning bill:", error);
    throw new Error("Failed to scan bill");
  }
};