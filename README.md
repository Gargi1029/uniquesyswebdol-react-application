## Running the Project Locally

Follow the steps below to run the application on your local machine.

### 1. Install Dependencies

First, install all required project dependencies.

```bash
npm install
```

### 2. Setup Environment Variables

Create a `.env.local` file in the root directory of the project.

You can copy the contents from the existing `.env` file and paste them into `.env.local`.

Your `.env.local` file should include the following variables:

```env
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token
SHOPIFY_STORE_DOMAIN=your_store_domain
```

### 3. Get Shopify Storefront API Access Token

To obtain the required Shopify API credentials:

1. Go to your **Shopify Admin Panel**.
2. Navigate to **Sales Channels → Headless**.
3. Open **Storefront API** settings.
4. Copy the **Storefront Access Token**.
5. Paste this token into the `SHOPIFY_STOREFRONT_ACCESS_TOKEN` variable in `.env.local`.

### 4. Add Shopify Store Domain

Find your **Shopify store domain** (example: `your-store-name.myshopify.com`) from the Shopify admin panel and add it to:

```
SHOPIFY_STORE_DOMAIN=your-store-name.myshopify.com
```

### 5. Start the Development Server

Run the following command to start the local development server:

```bash
npm run dev
```

### 6. Access the Application

Once the server starts successfully, open your browser and navigate to:

```
http://localhost:3000
```

You should now be able to run and test the application locally.
