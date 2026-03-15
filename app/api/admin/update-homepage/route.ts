import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const configPath = path.join(process.cwd(), "data", "site-config.json");
    
    // Read existing config
    const configFile = await fs.readFile(configPath, "utf-8");
    const config = JSON.parse(configFile);
    
    // Update homepage section
    config.homepage = {
      ...config.homepage,
      ...data
    };
    
    // Write back to file
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update homepage:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update homepage" },
      { status: 500 }
    );
  }
}
