# Ordering System - Quick Reference Card

## 🎯 URLs

| Page | URL | Purpose |
|------|-----|---------|
| Shared Hosting Order | `/hosting/shared/order?plan=basic` | Order shared hosting |
| VPS Hosting Order | `/hosting/vps/order?plan=starter` | Order VPS hosting |
| Cloud Hosting Order | `/hosting/cloud/order?plan=starter` | Order cloud hosting |
| Order Success | `/order/success?orderId=123` | Order confirmation |

## 🔑 Environment Variables (Required)

```bash
WHMCS_URL=https://secure.outsourceis.com
WHMCS_API_IDENTIFIER=your-identifier
WHMCS_API_SECRET=your-secret
WHMCS_VERSION=7.10.2

# Product IDs
NEXT_PUBLIC_WHMCS_SHARED_BASIC_PID=1
NEXT_PUBLIC_WHMCS_SHARED_PRO_PID=2
NEXT_PUBLIC_WHMCS_SHARED_BUSINESS_PID=3
```

## 📦 Plan IDs

| Plan Type | Plan ID | WHMCS PID Variable |
|-----------|---------|-------------------|
| Shared Basic | `basic` | `NEXT_PUBLIC_WHMCS_SHARED_BASIC_PID` |
| Shared Pro | `professional` | `NEXT_PUBLIC_WHMCS_SHARED_PRO_PID` |
| Shared Business | `business` | `NEXT_PUBLIC_WHMCS_SHARED_BUSINESS_PID` |
| VPS Starter | `starter` | `NEXT_PUBLIC_WHMCS_VPS_STARTER_PID` |
| VPS Pro | `professional` | `NEXT_PUBLIC_WHMCS_VPS_PRO_PID` |
| VPS Business | `business` | `NEXT_PUBLIC_WHMCS_VPS_BUSINESS_PID` |
| Cloud Starter | `starter` | `NEXT_PUBLIC_WHMCS_CLOUD_STARTER_PID` |
| Cloud Pro | `professional` | `NEXT_PUBLIC_WHMCS_CLOUD_PRO_PID` |
| Cloud Enterprise | `enterprise` | `NEXT_PUBLIC_WHMCS_CLOUD_ENTERPRISE_PID` |

## 💳 Payment Methods

| Method | ID | Configured In |
|--------|----|--------------| 
| Authorize.net | `authorize.net` | WHMCS (already setup) |
| PayPal | `paypal` | WHMCS |
| Bank Transfer | `banktransfer` | WHMCS |

## 🔄 Order Flow Steps

1. **Configuration** → Select billing cycle + domain
2. **Account Details** → Create account / Login
3. **Review & Payment** → Review + Select payment + Submit
4. **API Submission** → POST `/api/order/submit`
5. **WHMCS Processing** → Create client + order + invoice
6. **Payment** → Redirect to WHMCS payment page
7. **Confirmation** → Show success page

## 📝 Key Files to Edit

| What to Change | File to Edit | Line/Section |
|----------------|--------------|--------------|
| Pricing | `src/lib/config/products.ts` | `price` property |
| Features | `src/lib/config/products.ts` | `features` array |
| Discounts | `src/types/order.types.ts` | `billingCycleDiscounts` |
| Payment Methods | `src/lib/config/products.ts` | `paymentMethods` array |
| WHMCS Product IDs | `src/lib/config/products.ts` | `whmcsProductId` property |
| Tax Rate | `src/contexts/OrderContext.tsx` | Line ~50 (0.08 = 8%) |

## 🧪 Testing

### Test Order
```bash
npm run dev
# Go to http://localhost:3000/hosting/shared
# Click "Get Started" on any plan
# Complete the form
# Use test card: 4111111111111111
```

### Test API
```bash
curl -X POST http://localhost:3000/api/order/submit \
  -H "Content-Type: application/json" \
  -d '{
    "order": {...},
    "paymentMethod": "authorize.net"
  }'
```

### Verify in WHMCS
1. Admin → Clients → View Clients
2. Admin → Orders → Orders
3. Admin → Invoices

## 🐛 Common Fixes

| Error | Quick Fix |
|-------|-----------|
| "WHMCS API Error" | Check credentials in `.env.local` |
| "Product not found" | Verify product ID exists in WHMCS |
| "Client creation failed" | Check email isn't duplicate |
| Order not in WHMCS | Verify API permissions |
| Payment redirect fails | Check `WHMCS_URL` is correct |

## 📊 Component Usage

### Using OrderContext
```typescript
import { useOrder } from '@/contexts/OrderContext'

const { order, addItem, setCurrentStep } = useOrder()
```

### Getting Product Config
```typescript
import { getPlanById } from '@/lib/config/products'

const plan = getPlanById('basic', 'shared')
```

### Calculating Price
```typescript
import { calculatePriceForBillingCycle } from '@/lib/config/products'

const { price, discount, total } = calculatePriceForBillingCycle(
  4.99,
  'annually'
)
```

## 🎨 Customization Quick Tips

### Change Tax Rate
```typescript
// src/contexts/OrderContext.tsx
const tax = subtotal * 0.08 // Change 0.08 to your rate
```

### Add New Billing Cycle
```typescript
// src/types/order.types.ts
export type BillingCycle = 
  | 'monthly' 
  | 'quarterly'
  // ... existing
  | 'quadrennially' // Add new cycle
```

### Modify Discount Percentages
```typescript
// src/types/order.types.ts
export const billingCycleDiscounts = {
  monthly: 0,
  quarterly: 5,    // 5% off
  annually: 15,    // 15% off
  // Adjust as needed
}
```

## 🔧 WHMCS API Permissions

Required permissions for API credentials:
- ✅ AddClient
- ✅ GetClients  
- ✅ UpdateClient
- ✅ AddOrder
- ✅ GetOrders
- ✅ GetInvoices
- ✅ GetProducts

## 📞 Quick Links

- [Full Documentation](./ORDERING_SYSTEM.md)
- [Setup Guide](./ORDERING_SETUP_GUIDE.md)
- [README](./ORDERING_README.md)
- [WHMCS API Docs](https://developers.whmcs.com/api/)

## 💡 Pro Tips

1. **Always test in WHMCS test mode first**
2. **Keep product IDs in sync** between code and WHMCS
3. **Use environment variables** for all WHMCS configs
4. **Monitor first 10 orders** closely
5. **Test all payment methods** before going live
6. **Keep WHMCS updated** for security
7. **Backup regularly** before making changes

## 🚨 Before Production

- [ ] Update all environment variables to production
- [ ] Test real payment with small amount
- [ ] Verify email notifications work
- [ ] Enable HTTPS/SSL
- [ ] Test on mobile devices
- [ ] Clear test data from WHMCS
- [ ] Set payment gateway to production mode
- [ ] Monitor error logs for first day

## 📈 Success Metrics to Track

- Conversion rate (%) 
- Average order value ($)
- Time to complete order (minutes)
- Cart abandonment rate (%)
- Payment success rate (%)

---

**Keep this handy for quick reference!** 🚀

