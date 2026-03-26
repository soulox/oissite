# Ordering System Setup Guide

## Quick Start

This guide will help you set up the ordering system for your OISSite hosting platform.

## Prerequisites

Before you begin, make sure you have:

1. ✅ WHMCS installation (version 7.10+ or 8.0+)
2. ✅ WHMCS API credentials with appropriate permissions
3. ✅ Payment gateway configured in WHMCS (Authorize.net)
4. ✅ Products created in WHMCS
5. ✅ Node.js 18+ and npm installed

## Step 1: WHMCS Configuration

### 1.1 Create API Credentials

1. Log in to WHMCS Admin Panel
2. Go to **Setup → Staff Management → API Credentials**
3. Click **Generate New API Credential**
4. Note down:
   - API Identifier
   - API Secret
5. Set API permissions (required):
   - ✅ AddClient
   - ✅ GetClients
   - ✅ UpdateClient
   - ✅ AddOrder
   - ✅ GetOrders
   - ✅ GetInvoices
   - ✅ GetProducts
   - ✅ ValidateLogin

### 1.2 Create Products

Create the following products in WHMCS:

**Shared Hosting:**
1. Go to **Setup → Products/Services → Products/Services**
2. Click **Create New Product**
3. Fill in product details:
   - Product Type: Shared Hosting
   - Product Name: Basic Shared Hosting
   - Payment Type: Recurring
   - Pricing: Set your pricing tiers
4. Note down the **Product ID (PID)**
5. Repeat for Professional and Business plans

**VPS Hosting:**
1. Create VPS Starter plan
2. Create VPS Professional plan
3. Create VPS Business plan

**Cloud Hosting:**
1. Create Cloud Starter plan
2. Create Cloud Professional plan
3. Create Cloud Enterprise plan

### 1.3 Configure Payment Gateway

Your Authorize.net gateway should already be configured. Verify:

1. Go to **Setup → Payment Gateways**
2. Find **Authorize.net**
3. Ensure it's activated and configured correctly

## Step 2: Environment Configuration

### 2.1 Copy Environment Template

```bash
cp env.template .env.local
```

### 2.2 Configure Environment Variables

Edit `.env.local` and fill in your values:

```bash
# WHMCS Configuration
WHMCS_URL=https://secure.outsourceis.com
WHMCS_API_IDENTIFIER=your-api-identifier-here
WHMCS_API_SECRET=your-api-secret-here
WHMCS_VERSION=7.10.2

# Product IDs (use the PIDs you noted from WHMCS)
NEXT_PUBLIC_WHMCS_SHARED_BASIC_PID=1
NEXT_PUBLIC_WHMCS_SHARED_PRO_PID=2
NEXT_PUBLIC_WHMCS_SHARED_BUSINESS_PID=3
NEXT_PUBLIC_WHMCS_VPS_STARTER_PID=4
NEXT_PUBLIC_WHMCS_VPS_PRO_PID=5
NEXT_PUBLIC_WHMCS_VPS_BUSINESS_PID=6
NEXT_PUBLIC_WHMCS_CLOUD_STARTER_PID=7
NEXT_PUBLIC_WHMCS_CLOUD_PRO_PID=8
NEXT_PUBLIC_WHMCS_CLOUD_ENTERPRISE_PID=9
```

## Step 3: Update Product Pricing

### 3.1 Edit Product Configuration

Open `src/lib/config/products.ts` and update the pricing to match your WHMCS products:

```typescript
export const sharedHostingPlans: PlanConfig[] = [
  {
    id: 'basic',
    name: 'Basic Shared Hosting',
    type: 'shared-hosting',
    whmcsProductId: process.env.NEXT_PUBLIC_WHMCS_SHARED_BASIC_PID || '1',
    price: 4.99, // Update this to match your pricing
    originalPrice: 9.99,
    billingCycles: ['monthly', 'quarterly', 'semiannually', 'annually'],
    // ... rest of configuration
  },
  // ... other plans
]
```

### 3.2 Sync Pricing with WHMCS

Ensure the pricing in your configuration matches WHMCS:

1. Go to WHMCS Admin → Products → Products/Services
2. Click on each product
3. Verify pricing matches your `products.ts` configuration

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Test the System

### 5.1 Development Server

```bash
npm run dev
```

### 5.2 Test Order Flow

1. Navigate to `http://localhost:3000/hosting/shared`
2. Click "Get Started" on any plan
3. Complete the order form:
   - Step 1: Select billing cycle
   - Step 2: Enter customer information
   - Step 3: Review and select payment method
4. Submit the order

### 5.3 Verify in WHMCS

1. Log in to WHMCS Admin
2. Go to **Clients → View Clients**
3. Find the newly created client
4. Go to **Orders → Orders**
5. Verify the order was created
6. Check **Invoices** for the generated invoice

## Step 6: Test Payments

### 6.1 Use Test Credit Cards

In WHMCS test mode, use these test cards:

**Authorize.net Test Cards:**
- Visa: 4111111111111111
- MasterCard: 5424000000000015
- Amex: 378282246310005

**CVV:** Any 3-4 digits  
**Expiry:** Any future date

### 6.2 Complete Test Order

1. Create a test order
2. When redirected to WHMCS payment page
3. Use test credit card
4. Complete payment
5. Verify order status changes to "Active" in WHMCS

## Step 7: Production Deployment

### 7.1 Update Environment Variables

On your production server or Vercel:

1. Add all environment variables from `.env.local`
2. Update `WHMCS_URL` to production URL
3. Switch payment gateway to production mode in WHMCS

### 7.2 Deploy

**Vercel:**
```bash
vercel --prod
```

**Custom Server:**
```bash
npm run build
npm start
```

### 7.3 Verify Production

1. Test order creation in production
2. Verify WHMCS integration
3. Test payment processing with real cards
4. Monitor error logs

## Troubleshooting

### Issue: "WHMCS API Error"

**Solution:**
- Verify API credentials are correct
- Check API permissions in WHMCS
- Ensure WHMCS URL is accessible

### Issue: "Product not found"

**Solution:**
- Verify product IDs in environment variables
- Check products exist in WHMCS
- Ensure product IDs match WHMCS PIDs

### Issue: "Client creation failed"

**Solution:**
- Check required fields are filled
- Verify email doesn't already exist
- Check WHMCS client custom fields

### Issue: "Payment redirect not working"

**Solution:**
- Verify WHMCS_URL is correct
- Check invoice was created
- Ensure payment gateway is enabled

### Issue: "Order not appearing in WHMCS"

**Solution:**
- Check WHMCS API logs
- Verify API credentials have correct permissions
- Check error messages in browser console

## Support & Resources

### Documentation
- [ORDERING_SYSTEM.md](./ORDERING_SYSTEM.md) - Complete system documentation
- [WHMCS API Docs](https://developers.whmcs.com/api/) - Official WHMCS API documentation

### Common Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Test WHMCS connection
curl -X POST "https://secure.outsourceis.com/includes/api.php" \
  -d "action=GetProducts&identifier=YOUR_ID&secret=YOUR_SECRET&responsetype=json"
```

### Need Help?

1. Check [ORDERING_SYSTEM.md](./ORDERING_SYSTEM.md) for detailed documentation
2. Review WHMCS system logs
3. Check browser console for errors
4. Review API response logs

## Next Steps

Once the ordering system is working:

1. **Customize Design**: Update colors, fonts, and branding
2. **Add Analytics**: Track conversion rates and user behavior
3. **Email Templates**: Customize order confirmation emails
4. **Domain Integration**: Add domain registration to orders
5. **Add-ons**: Implement SSL, backups, and other add-ons
6. **Promo Codes**: Add coupon/discount code support
7. **Multi-currency**: Support multiple currencies
8. **A/B Testing**: Test different pricing and layouts

## Security Checklist

Before going live, ensure:

- [ ] HTTPS/SSL is enabled
- [ ] Environment variables are secure
- [ ] API credentials are not exposed
- [ ] Payment gateway is in production mode
- [ ] Test mode is disabled in WHMCS
- [ ] Rate limiting is configured
- [ ] Error messages don't expose sensitive data
- [ ] WHMCS is updated to latest version
- [ ] Regular backups are configured

## Congratulations!

Your ordering system is now set up and ready to accept orders! 🎉

Monitor your first few orders closely to ensure everything is working correctly.

