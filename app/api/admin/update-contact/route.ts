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
    
    // Update contact and social sections
    config.contact = {
      ...config.contact,
      phone: data.phone,
      tollFree: data.tollFree,
      fax: data.fax,
      email: data.email,
      salesEmail: data.salesEmail,
      supportEmail: data.supportEmail,
      address: data.address,
      businessHours: data.businessHours
    };
    
    config.social = data.social;
    
    // Write back to file
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update contact:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update contact information" },
      { status: 500 }
    );
  }
}
