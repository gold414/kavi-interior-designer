import { ChatMessage, LLMProvider, StreamChunk, ToolCall } from "../types";
import { QUANTA_DISCLOSURE } from "../prompts/system-prompt";

export class MockProvider implements LLMProvider {
  name = "Mock Quanta Provider (Offline)";

  async *chatStream(messages: ChatMessage[]): AsyncIterable<StreamChunk> {
    const lastMessage = messages[messages.length - 1];
    const userMessages = messages.filter((m) => m.role === "user");
    const lastUserText = userMessages[userMessages.length - 1]?.content || "";
    const toolResults = messages.filter((m) => m.role === "tool");
    const lastToolResult = toolResults[toolResults.length - 1];

    // Simulate small latency for realistic feel in dev
    await new Promise((r) => setTimeout(r, 100));

    // If the previous turn yielded a tool result, formulate the response based on the tool result
    if (lastMessage?.role === "tool" && lastToolResult) {
      let parsedResult: Record<string, unknown> = {};
      try {
        parsedResult = JSON.parse(lastToolResult.content);
      } catch {
        parsedResult = {};
      }

      const text = this.formatToolResultResponse(lastUserText, parsedResult);
      for (const word of text.split(" ")) {
        yield { text: word + " " };
        await new Promise((r) => setTimeout(r, 15));
      }
      yield { finishReason: "stop" };
      return;
    }

    // Check if we should call a tool based on user text
    const toolCall = this.determineToolCall(lastUserText);
    if (toolCall) {
      yield { toolCall };
      yield { finishReason: "tool_calls" };
      return;
    }

    // Conversational text response based on language and topic
    const text = this.generateConversationalResponse(lastUserText);
    for (const word of text.split(" ")) {
      yield { text: word + " " };
      await new Promise((r) => setTimeout(r, 15));
    }
    yield { finishReason: "stop" };
  }

  private determineToolCall(input: string): ToolCall | null {
    const text = input.toLowerCase();

    // 1. Phone number detected -> save enquiry draft
    const phoneMatch = input.match(/\b(?:[6-9]\d{9})\b/);
    if (
      phoneMatch &&
      (text.includes("name") ||
        text.includes("book") ||
        text.includes("visit") ||
        text.includes("call") ||
        text.includes("chennai") ||
        text.includes("coimbatore") ||
        text.includes("contact"))
    ) {
      return {
        id: `call_${Date.now()}`,
        name: "save_enquiry_draft",
        arguments: {
          customerName: "Website Visitor",
          phone: phoneMatch[0],
          city: text.includes("chennai")
            ? "Chennai"
            : text.includes("coimbatore")
              ? "Coimbatore"
              : "Tamil Nadu",
          service: text.includes("kitchen")
            ? "modular-kitchen"
            : text.includes("wardrobe")
              ? "wardrobes"
              : "Interior Consultation",
          propertyType: "house",
          summary: input,
        },
      };
    }

    // 2. Urgent callback or dispute
    if (
      text.includes("urgent callback") ||
      text.includes("speak to manager") ||
      text.includes("complaint")
    ) {
      return {
        id: `call_${Date.now()}`,
        name: "request_human_callback",
        arguments: {
          phone: phoneMatch ? phoneMatch[0] : "Provided in chat",
          reason: input,
          preferredTime: "Immediately",
        },
      };
    }

    // 3. Project search
    if (
      text.includes("project") ||
      text.includes("photo") ||
      text.includes("work") ||
      text.includes("sample") ||
      text.includes("chennai") ||
      text.includes("portfolio") ||
      text.includes("படங்கள்")
    ) {
      let service = undefined;
      if (text.includes("kitchen")) service = "modular-kitchen";
      if (text.includes("wardrobe")) service = "wardrobes";
      if (text.includes("tv")) service = "tv-unit";

      let city = undefined;
      if (text.includes("chennai")) city = "chennai";
      if (text.includes("coimbatore")) city = "coimbatore";
      if (text.includes("madurai")) city = "madurai";

      return {
        id: `call_${Date.now()}`,
        name: "search_projects",
        arguments: { service, city },
      };
    }

    // 4. Estimate calculation
    if (
      text.includes("estimate") ||
      text.includes("cost") ||
      text.includes("price") ||
      text.includes("budget") ||
      text.includes("how much") ||
      text.includes("evlo") ||
      text.includes("aagum") ||
      text.includes("rate") ||
      text.includes("விலை") ||
      text.includes("செலவு") ||
      text.includes("செலவாகும்") ||
      text.includes("எவ்வளவு")
    ) {
      let serviceSlug = "modular-kitchen";
      if (text.includes("wardrobe") || text.includes("வார்ட்ரோப்") || text.includes("அலமாரி"))
        serviceSlug = "wardrobes";
      else if (text.includes("tv") || text.includes("டிவி")) serviceSlug = "tv-unit";
      else if (text.includes("ceiling") || text.includes("சீலிங்")) serviceSlug = "false-ceiling";
      else if (text.includes("paint") || text.includes("வர்ணம்") || text.includes("பெயிண்ட்"))
        serviceSlug = "painting";
      else if (
        text.includes("full") ||
        text.includes("2bhk") ||
        text.includes("3bhk") ||
        text.includes("முழு வீடு")
      )
        serviceSlug = "residential";
      else if (text.includes("kitchen") || text.includes("சமையலறை"))
        serviceSlug = "modular-kitchen";

      let tier = "standard";
      if (text.includes("basic") || text.includes("budget") || text.includes("low")) tier = "basic";
      if (text.includes("premium") || text.includes("luxury") || text.includes("acrylic"))
        tier = "premium";

      return {
        id: `call_${Date.now()}`,
        name: "calculate_estimate",
        arguments: {
          serviceSlug,
          tier,
          dimensions: { kitchenPreset: "medium" },
        },
      };
    }

    // 5. Business credentials
    if (
      text.includes("experience") ||
      text.includes("years") ||
      text.includes("process") ||
      text.includes("visit") ||
      text.includes("who are you") ||
      text.includes("varusham")
    ) {
      return {
        id: `call_${Date.now()}`,
        name: "get_business_info",
        arguments: {},
      };
    }

    // 6. Services list
    if (
      text.includes("service") ||
      text.includes("what do you do") ||
      text.includes("enna velai") ||
      text.includes("சேவைகள்")
    ) {
      return {
        id: `call_${Date.now()}`,
        name: "get_services",
        arguments: {},
      };
    }

    return null;
  }

  private formatToolResultResponse(userText: string, toolResult: Record<string, unknown>): string {
    const isTamil = /[\u0B80-\u0BFF]/.test(userText);
    const isTanglish = /\b(vanakkam|evlo|aagum|panreenga|sollunga|irukku|veedu)\b/i.test(userText);

    if (toolResult.rangeText) {
      if (isTamil) {
        return `உங்க தேவைக்கான உத்தேச பட்ஜெட் அளவு: **${toolResult.rangeText}** ஆகும்.\n\n${toolResult.disclaimer}\n\nதுல்லியமான அளவு மற்றும் வடிவமைப்பிற்கு, எங்கள் வடிவமைப்பாளர் உங்கள் இடத்தை நேரில் பார்வையிட்டு மதிப்பீடு வழங்குவார்.`;
      }
      if (isTanglish) {
        return `Unga require-ment-ku approximate budget range: **${toolResult.rangeText}**.\n\n${toolResult.disclaimer}\n\nExact measurement and materials confirm panna, namma senior designer site visit panni direct quotation tharuvaaru. Unga contact number share panreengala?`;
      }
      return `Based on standard dimensions, the approximate budget range for ${toolResult.service || "this scope"} is **${toolResult.rangeText}** (${toolResult.tier || "standard"} quality).\n\n*${toolResult.disclaimer}*\n\nWould you like to schedule a free physical site measurement by our senior designer?`;
    }

    if (toolResult.projects) {
      const projectsArr = Array.isArray(toolResult.projects) ? toolResult.projects : [];
      const count =
        (typeof toolResult.matchedCount === "number" ? toolResult.matchedCount : null) ??
        projectsArr.length;
      if (isTamil) {
        return `நாங்கள் தமிழ்நாட்டில் வெற்றிகரமாக முடித்த ${count} திட்டங்களை இங்கே பார்க்கலாம். இவற்றில் மாடுலர் கிச்சன், வார்ட்ரோப் மற்றும் முழு வீட்டு வடிவமைப்புகள் அடங்கும். உங்கள் வீட்டிற்கு எந்த மாதிரி வடிவமைப்பு பிடிக்கும்?`;
      }
      if (isTanglish) {
        return `Namma Tamil Nadu-la complete panna ${count} projects verify pannalaam. Ungaluku indha style projects pudichiruka? Site measurement schedule panlaama?`;
      }
      return `Here are verified completed projects from Tamil Nadu matching your requirements. Our dedicated teams execute complete turnkey interiors. Would you like to schedule a site measurement for your home?`;
    }

    if (toolResult.services) {
      if (isTamil) {
        return `கவி இன்டீரியர் டிசைனர் வழங்கும் 7 உறுதிசெய்யப்பட்ட சேவைகள்:\n1. குடியிருப்பு உட்புற வடிவமைப்பு\n2. வணிக வளாக உட்புற வடிவமைப்பு\n3. மாடுலர் சமையலறை\n4. வார்ட்ரோப்கள் & லாஃப்ட்\n5. ஃபால்ஸ் சீலிங் & விளக்குகள்\n6. டிவி ஷோகேஸ் யூனிட்டுகள்\n7. பெயிண்டிங் & ஃபினிஷிங்\n\nஇதில் உங்களுக்கு எந்த வேலை தேவைப்படுகிறது?`;
      }
      return `Kavi Interior Designer offers 7 confirmed specialist services:\n1. Residential Interiors\n2. Commercial Interiors\n3. Modular Kitchens\n4. Wardrobes & Lofts\n5. False Ceilings & Lighting\n6. TV Units & Showcases\n7. Painting & Finishes\n\nWhich of these would you like to explore for your space?`;
    }

    if (toolResult.businessName) {
      return `Kavi Interior Designer has **30 years of woodworking craftsmanship experience** across Tamil Nadu. Our dedicated teams handle houses, apartments, offices, and showrooms. Every project begins with a senior designer taking physical site measurements before generating a transparent itemized quotation.`;
    }

    if (toolResult.leadId) {
      if (isTamil) {
        return `மிக்க நன்றி! உங்கள் விவரங்கள் பதிவு செய்யப்பட்டுள்ளது (Ref: ${toolResult.leadId}). கவி குழுவினர் உங்களை விரைவில் தொடர்புகொண்டு நேரில் அளவீடு எடுக்க ஏற்பாடு செய்வார்கள்.`;
      }
      return `Thank you! Your enquiry has been registered (Ref: ${toolResult.leadId}). Kavi's team will contact you shortly to coordinate a free physical site measurement.`;
    }

    return "Thank you for the details. How else can I assist with your interior design plans today?";
  }

  private generateConversationalResponse(input: string): string {
    const isTamil = /[\u0B80-\u0BFF]/.test(input);
    const isTanglish = /\b(vanakkam|evlo|aagum|panreenga|sollunga|irukku|veedu|enga|solla)\b/i.test(
      input
    );

    if (isTamil) {
      return `வணக்கம்! நான் குவாண்டா, கவி இன்டீரியர் டிசைனரின் ஏஐ உதவியாளர். உங்கள் வீட்டிற்கோ அல்லது வணிக வளாகத்திற்கோ உட்புற வடிவமைப்பு செய்ய திட்டமிட்டுள்ளீர்களா? மாடுலர் கிச்சன், வார்ட்ரோப் அல்லது முழு வீட்டு அலங்காரம் பற்றி என்னிடம் கேட்கலாம்.\n\n*${QUANTA_DISCLOSURE}*`;
    }

    if (isTanglish) {
      return `Vanakkam! Naan Quanta, Kavi Interior Designer-oda AI assistant. Unga veetuku modular kitchen, wardrobe, TV unit illa full interior panra plan irukka? Unga requirement sonneenga-na range calculate panni tharen!\n\n*${QUANTA_DISCLOSURE}*`;
    }

    return `Hello! I am Quanta, the AI assistant for Kavi Interior Designer. With 30 years of woodworking experience across Tamil Nadu, we specialize in modular kitchens, wardrobes, false ceilings, TV units, and complete residential and commercial interiors. What type of project are you planning?\n\n*${QUANTA_DISCLOSURE}*`;
  }
}
