import { ImageResponse } from "@vercel/og";

export default defineEventHandler(async (event) => {
  try {
    const { title, userName, base64Image } = getQuery(event) as {
      title: string;
      userName: string;
      base64Image: string;
    };

    const html = `
      <div style="
        height: 100%;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: #1a1a1a;
        font-size: 32px;
        font-weight: 600;
        position: relative;
      ">
        ${
          base64Image
            ? `
          <img 
            src="data:image/png;base64,${base64Image}"
            style="
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              object-fit: cover;
              opacity: 0.3;
            "
          />
        `
            : ""
        }
        
        <div style="
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 100%);
        "></div>
        
        <div style="
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          z-index: 1;
          text-align: center;
          color: white;
        ">
          <div style="
            font-size: 48px;
            font-weight: 700;
            margin-bottom: 20px;
            line-height: 1.2;
            max-width: 80%;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
          ">
            ${title}
          </div>
          
          <div style="
            font-size: 24px;
            font-weight: 400;
            color: #cbd5e1;
            margin-bottom: 20px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
          ">
            by ${userName}
          </div>
          
          <div style="
            font-size: 18px;
            font-weight: 500;
            color: #94a3b8;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
          ">
            MainPlayer Stories
          </div>
        </div>
      </div>
    `;

    return new ImageResponse(html, {
      width: 1200,
      height: 630,
    });
  } catch (error) {
    console.error("Error generating OG image:", error);
    return new Response("Failed to generate image", { status: 500 });
  }
});
