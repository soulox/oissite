# Ordering System Documentation

## Overview

The OISSite ordering system provides a modern, step-by-step checkout experience for hosting products that's fully integrated with WHMCS. The system handles order creation, customer account management, and payment processing through WHMCS's existing payment gateway integrations.

## Features

### ✅ Multi-Step Order Flow
- **Step 1: Configuration** - Select billing cycle, domain, and add-ons
- **Step 2: Account Details** - Create account or login as existing customer
- **Step 3: Review & Payment** - Review order and complete payment

### ✅ Modern UI/UX
- Clean, intuitive interface with progress indicators
- Responsive design for all devices
- Real-time order summary with pricing breakdown
- Visual billing cycle comparison with savings indicators

### ✅ WHMCS Integration
- Automatic client creation for new customers
- Order submission to WHMCS
- Invoice generation
- Payment processing through WHMCS (Authorize.net, PayPal, etc.)
- Redirect to WHMCS payment gateway for secure checkout

### ✅ Payment Options
- Credit Card via Authorize.net (configured in WHMCS)
- PayPal
- Bank Transfer
- Additional payment gateways configured in WHMCS

## Architecture

### File Structure

```
src/
├── types/
│   └── order.types.ts              # Order type definitions and schemas
├── lib/
│   └── config/
│       └── products.ts              # Product configurations and pricing
├── contexts/
│   └── OrderContext.tsx             # Order state management
├── components/
│   └── order/
│       ├── OrderWizard.tsx          # Main multi-step wizard
│       ├── OrderSummaryCard.tsx     # Reusable order summary
│       └── steps/
│           ├── ConfigurationStep.tsx # Step 1: Plan configuration
│           ├── CustomerInfoStep.tsx  # Step 2: Customer information
│           └── ReviewStep.tsx        # Step 3: Review & payment
├── app/
│   ├── hosting/
│   │   ├── shared/order/page.tsx    # Shared hosting order page
│   │   ├── vps/order/page.tsx       # VPS hosting order page
│   │   └── cloud/order/page.tsx     # Cloud hosting order page
│   ├── order/
│   │   └── success/page.tsx         # Order confirmation page
│   └── api/
│       └── order/
│           └── submit/route.ts      # Order submission endpoint
```

### Data Flow

1. **Plan Selection** → User clicks "Get Started" on any hosting plan
2. **Configuration** → User selects billing cycle and options
3. **Customer Info** → User creates account or logs in
4. **Review** → User reviews order and selects payment method
5. **Submit** → Order is sent to `/api/order/submit`
6. **WHMCS Processing**:
   - Create/find client in WHMCS
   - Create order in WHMCS
   - Generate invoice
   - Return payment URL
7. **Payment** → User is redirected to WHMCS payment page
8. **Confirmation** → User sees success page after payment

## Configuration

### Environment Variables

Add these to your `.env.local` file:

```bash
# WHMCS Configuration (Required)
WHMCS_URL=https://secure.outsourceis.com
WHMCS_API_IDENTIFIER=your-api-identifier
WHMCS_API_SECRET=your-api-secret
WHMCS_VERSION=7.10.2

# Product IDs (Map to your WHMCS product IDs)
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

### WHMCS Product Setup

1. **Create Products in WHMCS**:
   - Go to WHMCS Admin → Setup → Products/Services
   - Create products for each hosting plan
   - Note down the Product ID (PID) for each

2. **Configure Payment Gateways**:
   - WHMCS Admin → Setup → Payment Gateways
   - Enable and configure Authorize.net (already done)
   - Add any additional payment methods

3. **API Credentials**:
   - WHMCS Admin → Setup → Staff Management → API Credentials
   - Create API credentials with appropriate permissions
   - Update environment variables

### Product Configuration

Edit `src/lib/config/products.ts` to update:
- Plan names and descriptions
- Pricing and billing cycles
- Features and specifications
- WHMCS product ID mappings

## Usage

### Adding a New Plan

1. **Update Product Configuration**:

```typescript
// src/lib/config/products.ts
export const sharedHostingPlans: PlanConfig[] = [
  // ... existing plans
  {
    id: 'enterprise',
    name: 'Enterprise Shared Hosting',
    type: 'shared-hosting',
    whmcsProductId: '10', // Your WHMCS product ID
    price: 39.99,
    originalPrice: 79.99,
    billingCycles: ['monthly', 'annually'],
    features: [
      'Unlimited Websites',
      '500 GB SSD Storage',
      // ... more features
    ],
    specifications: {
      storage: '500 GB',
      bandwidth: 'Unlimited',
      // ... more specs
    },
  },
]
```

2. **Update Plan Component**:

```typescript
// src/components/features/hosting/SharedHostingPlans.tsx
const sharedPlans = [
  // ... existing plans
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 39.99,
    // ... plan details
  },
]
```

3. **Create WHMCS Product**: Create corresponding product in WHMCS admin

### Customizing Billing Cycles

Edit `src/types/order.types.ts` to modify:
- Available billing cycles
- Discount percentages
- Multipliers for pricing

```typescript
export const billingCycleDiscounts: Record<BillingCycle, number> = {
  monthly: 0,
  quarterly: 5,
  semiannually: 10,
  annually: 15,
  biennially: 20,
  triennially: 25,
}
```

### Customizing Payment Methods

Edit `src/lib/config/products.ts`:

```typescript
export const paymentMethods = [
  {
    id: 'authorize.net',
    name: 'Credit Card (Authorize.net)',
    description: 'Pay securely with your credit or debit card',
    icon: '💳',
    enabled: true, // Set to false to disable
  },
  // Add more payment methods
]
```

## API Endpoints

### POST `/api/order/submit`

Submits an order to WHMCS.

**Request Body**:
```json
{
  "order": {
    "items": [...],
    "customer": {...},
    "subtotal": 19.99,
    "tax": 1.60,
    "total": 21.59
  },
  "paymentMethod": "authorize.net"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "orderId": "123",
    "invoiceId": "456",
    "clientId": "789",
    "paymentUrl": "https://secure.outsourceis.com/viewinvoice.php?id=456"
  }
}
```

## Payment Flow

### Using WHMCS Payment Gateway (Recommended)

The system uses WHMCS's existing payment gateway integration:

1. Order is created in WHMCS
2. Invoice is generated
3. User is redirected to WHMCS invoice page
4. WHMCS handles payment through Authorize.net
5. User returns to success page

**Benefits**:
- Leverage existing WHMCS payment setup
- PCI compliance handled by WHMCS
- No additional payment gateway integration needed
- Use WHMCS's fraud protection and security

### Alternative: Direct Payment Integration

If you prefer to handle payments directly:

1. Integrate Authorize.net SDK in the ReviewStep
2. Process payment before order submission
3. Pass payment status to order submission
4. Update WHMCS invoice as paid

## Security Considerations

### Client-Side
- All forms use Zod validation
- Input sanitization
- HTTPS required for production
- No sensitive data in URLs

### Server-Side
- API route validation
- WHMCS API authentication
- Environment variable security
- SQL injection prevention (via WHMCS API)

### Payment
- PCI compliance through WHMCS
- Secure redirect to payment gateway
- No credit card data stored locally
- HTTPS/SSL required

## Testing

### Development Testing

1. **Test with WHMCS Sandbox**:
   - Use WHMCS test mode
   - Configure Authorize.net sandbox credentials in WHMCS
   - Test full order flow

2. **Test Order Creation**:
```bash
# Create a test order
curl -X POST http://localhost:3000/api/order/submit \
  -H "Content-Type: application/json" \
  -d '{
    "order": {...},
    "paymentMethod": "authorize.net"
  }'
```

3. **Test Different Scenarios**:
   - New customer order
   - Existing customer order
   - Different billing cycles
   - Multiple payment methods
   - Failed payment handling

### Production Testing

1. Use test credit cards in WHMCS test mode
2. Create test orders with small amounts
3. Verify order appears in WHMCS
4. Verify email notifications
5. Test payment processing

## Troubleshooting

### Common Issues

**Order not appearing in WHMCS**:
- Check WHMCS API credentials
- Verify product IDs are correct
- Check API logs in WHMCS
- Verify API permissions

**Payment redirect not working**:
- Verify WHMCS_URL is correct
- Check invoice was created
- Verify payment gateway is enabled in WHMCS

**Client creation fails**:
- Check for duplicate email
- Verify required fields
- Check WHMCS client custom fields

**Price mismatch**:
- Update product configuration
- Verify billing cycle pricing in WHMCS
- Check tax calculation

## Future Enhancements

### Planned Features
- [ ] Domain registration integration
- [ ] Add-ons selection (SSL, backups, etc.)
- [ ] Promo code support
- [ ] Multi-currency support
- [ ] Saved payment methods
- [ ] One-click upsells
- [ ] Subscription management
- [ ] Auto-renewal settings

### Potential Improvements
- Email verification before order
- Phone verification for fraud prevention
- Real-time inventory checking
- Dynamic pricing based on region
- A/B testing for conversion optimization

## Support

For issues or questions:
- Check WHMCS API documentation
- Review WHMCS system logs
- Contact WHMCS support for payment gateway issues
- Check this documentation for configuration help

## License

This ordering system is part of the OISSite project and follows the same license terms.

