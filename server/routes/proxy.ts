import { RequestHandler } from "express";
import { getPrimeToken } from "./cookie";

export const handleProxy: RequestHandler = async (req, res) => {
  try {
    // Extract parameters from query string
    const { netflix, prime, jiohotstar } = req.query;
    let contentId: string | null = null;
    let service: string = "";

    if (netflix && typeof netflix === "string") {
      contentId = netflix;
      service = "netflix";
    } else if (prime && typeof prime === "string") {
      contentId = prime;
      service = "prime";
    } else if (jiohotstar && typeof jiohotstar === "string") {
      contentId = jiohotstar;
      service = "jiohotstar";
    }

    // Validate that we have a content ID
    if (!contentId) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameter: netflix, prime, or jiohotstar",
      });
    }

    // Get the prime token
    const primeToken = await getPrimeToken();
    if (!primeToken) {
      return res.status(500).json({
        success: false,
        error: "Failed to fetch prime token",
      });
    }

    // Build the base URL based on service (for now using net51.cc/hls for all)
    // This can be extended in the future for different services
    const baseUrl = `https://net51.cc/hls/${contentId}.m3u8`;

    // Add the token and referer as query parameters
    const referer = "https%3A%2F%2Fnet51.cc"; // URL encoded: https://net51.cc
    const streamUrl = `${baseUrl}?${primeToken}&referer=${referer}`;

    // Wrap with the proxy service
    const proxyService = "https://iosmirror.vflix.life/api/stream-proxy";
    const finalUrl = `${proxyService}?url=${encodeURIComponent(streamUrl)}`;

    // Return the final proxy URL
    res.json({
      success: true,
      url: finalUrl,
      service,
      contentId,
    });
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate proxy URL",
    });
  }
};
