import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface ProductDescriptionInput {
  productName: string;
  category: string;
  materials?: string;
  craftStory?: string;
  artisanName?: string;
  region?: string;
  techniques?: string;
}

export interface GeneratedDescription {
  title: string;
  shortDescription: string;
  fullDescription: string;
  craftStory: string;
  seoKeywords: string[];
}

export async function generateProductDescription(input: ProductDescriptionInput): Promise<GeneratedDescription> {
  try {
    const prompt = `
Generate compelling product descriptions for an Indian handicraft marketplace. Create content that connects buyers emotionally with the craft and artisan story.

Product Details:
- Name: ${input.productName}
- Category: ${input.category}
- Materials: ${input.materials || 'Not specified'}
- Artisan: ${input.artisanName || 'Traditional craftsperson'}
- Region: ${input.region || 'India'}
- Craft Story: ${input.craftStory || 'Traditional techniques passed down through generations'}
- Techniques: ${input.techniques || 'Handcrafted using traditional methods'}

Generate the response in JSON format with these fields:
{
  "title": "Optimized product title (max 80 characters)",
  "shortDescription": "Brief compelling description for product cards (max 150 characters)",
  "fullDescription": "Detailed product description highlighting craftsmanship, materials, and cultural significance (200-300 words)",
  "craftStory": "Engaging narrative about the craft tradition, techniques, and artisan heritage (150-200 words)",
  "seoKeywords": ["array", "of", "relevant", "seo", "keywords", "for", "indian", "handicrafts"]
}

Focus on:
- Cultural heritage and tradition
- Artisan skill and craftsmanship
- Quality of materials
- Unique characteristics
- Emotional connection
- Authenticity and heritage value
`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert copywriter specializing in Indian handicrafts and cultural products. Create compelling, authentic descriptions that honor the craft tradition while appealing to modern buyers."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title || input.productName,
      shortDescription: result.shortDescription || `Authentic ${input.category} handcrafted with traditional techniques`,
      fullDescription: result.fullDescription || `This beautiful ${input.productName} represents the finest in traditional Indian craftsmanship. Handmade using time-honored techniques, each piece is unique and carries the cultural heritage of India.`,
      craftStory: result.craftStory || `Created by skilled artisans using traditional methods passed down through generations, this piece embodies the rich cultural heritage of Indian craftsmanship.`,
      seoKeywords: result.seoKeywords || ["indian", "handicraft", "traditional", "handmade", "artisan", input.category.toLowerCase()]
    };
  } catch (error) {
    console.error("Error generating product description:", error);
    
    // Fallback descriptions
    return {
      title: input.productName,
      shortDescription: `Authentic ${input.category} handcrafted with traditional techniques`,
      fullDescription: `This beautiful ${input.productName} represents the finest in traditional Indian craftsmanship. Handmade using time-honored techniques, each piece is unique and carries the cultural heritage of India.`,
      craftStory: `Created by skilled artisans using traditional methods passed down through generations, this piece embodies the rich cultural heritage of Indian craftsmanship.`,
      seoKeywords: ["indian", "handicraft", "traditional", "handmade", "artisan", input.category.toLowerCase()]
    };
  }
}

export async function enhanceProductImages(base64Images: string[]): Promise<string[]> {
  try {
    // For now, return the original images
    // In a production environment, you could use AI to enhance image quality
    return base64Images;
  } catch (error) {
    console.error("Error enhancing product images:", error);
    return base64Images;
  }
}

export async function generateMarketingContent(product: {
  name: string;
  category: string;
  description: string;
  artisanName?: string;
}): Promise<{
  socialMediaPost: string;
  emailSubject: string;
  emailContent: string;
}> {
  try {
    const prompt = `
Create marketing content for this Indian handicraft product:

Product: ${product.name}
Category: ${product.category}
Description: ${product.description}
Artisan: ${product.artisanName || 'Traditional craftsperson'}

Generate marketing content in JSON format:
{
  "socialMediaPost": "Engaging social media post (max 280 characters) with relevant hashtags",
  "emailSubject": "Compelling email subject line (max 50 characters)",
  "emailContent": "Email marketing content highlighting the product's unique value (100-150 words)"
}

Focus on cultural heritage, authenticity, and emotional appeal.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a marketing expert specializing in Indian handicrafts and cultural products."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      socialMediaPost: result.socialMediaPost || `Discover authentic ${product.category} - ${product.name} 🎨 #IndianHandicrafts #TraditionalCrafts #Handmade`,
      emailSubject: result.emailSubject || `New Arrival: ${product.name}`,
      emailContent: result.emailContent || `Discover the beauty of traditional Indian craftsmanship with our latest addition - ${product.name}. Each piece tells a story of cultural heritage and artisan skill.`
    };
  } catch (error) {
    console.error("Error generating marketing content:", error);
    
    return {
      socialMediaPost: `Discover authentic ${product.category} - ${product.name} 🎨 #IndianHandicrafts #TraditionalCrafts #Handmade`,
      emailSubject: `New Arrival: ${product.name}`,
      emailContent: `Discover the beauty of traditional Indian craftsmanship with our latest addition - ${product.name}. Each piece tells a story of cultural heritage and artisan skill.`
    };
  }
}
