import { encode } from 'js-base64';

export async function uploadToImageKit(base64Data: string, fileName: string): Promise<string> {
  const privateKey = process.env.EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) throw new Error("ImageKit Private Key is missing");

  // Basic auth requires base64 encoded privateKey + ":"
  const authHeader = "Basic " + encode(privateKey + ":");

  const formData = new FormData();
  formData.append("file", base64Data); 
  formData.append("fileName", fileName);
  formData.append("useUniqueFileName", "true");

  try {
    const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: {
        "Authorization": authHeader,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("ImageKit raw error:", errorText);
      throw new Error(`ImageKit upload failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error("Error uploading to ImageKit:", error);
    throw error;
  }
}
