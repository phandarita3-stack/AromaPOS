/**
 * =============================================================================
 * THE DATA ANALYSIS PROCESS PIPELINE
 * Based on the Standard 5-Step Data Analysis Framework:
 * Step 1: Define the question
 * Step 2: Collect the data
 * Step 3: Clean the data
 * Step 4: Analyze the data
 * Step 5: Visualize and share your findings
 * =============================================================================
 */

export const BUSINESS_QUESTIONS = [
  {
    id: 'REVENUE_GROWTH',
    step: 1,
    titleEn: 'Revenue & Profit Health',
    titleKm: 'ប្រាក់ចំណូល និងប្រាក់ចំណេញដុល',
    questionEn: 'How are gross/net sales, tax, and profit margins trending across time?',
    questionKm: 'តើប្រាក់ចំណូលសរុប ពន្ធ និងភាគរយចំណេញមានការប្រែប្រួលយ៉ាងដូចម្តេច?',
    recommendedTab: 'overview',
    recommendedPreset: 'month',
    icon: 'TrendingUp',
    kpis: ['Net Sales', 'Gross Margin %', 'AOV', 'Total Discounts']
  },
  {
    id: 'MENU_PERFORMANCE',
    step: 1,
    titleEn: 'Menu & Product Ranking (Pareto 80/20)',
    titleKm: 'ចំណាត់ថ្នាក់ទំនិញ & ម៉ឺនុយលក់ដាច់',
    questionEn: 'Which coffee beans, drinks, and pastries drive 80% of sales vs low-performing items?',
    questionKm: 'តើភេសជ្ជៈ និងនំបុ័ងណាខ្លះដែលរកចំណូលបាន ៨០% ហើយមុខណាខ្លះលក់មិនសូវដាច់?',
    recommendedTab: 'products',
    recommendedPreset: 'all',
    icon: 'Coffee',
    kpis: ['Top 5 Sellers', 'Units Sold', 'Margin Contribution', 'Depletion Rate']
  },
  {
    id: 'PEAK_RUSH_HOURS',
    step: 1,
    titleEn: 'Rush Hours & Shift Staffing',
    titleKm: 'ម៉ោងមមាញឹក & កាលវិភាគបុគ្គលិក',
    questionEn: 'When are customer rush hours and how should baristas and cashiers be scheduled?',
    questionKm: 'តើម៉ោងណាខ្លះដែលភ្ញៀវចូលច្រើនជាងគេ ហើយគួររៀបចំបារីស្តាយ៉ាងដូចម្តេច?',
    recommendedTab: 'peak-hours',
    recommendedPreset: 'week',
    icon: 'Clock',
    kpis: ['Peak Rush Interval', 'Hourly Order Velocity', 'Barista Ticket Count']
  },
  {
    id: 'COGS_AND_WASTE',
    step: 1,
    titleEn: 'COGS, Dial-In & Spoilage Waste',
    titleKm: 'ថ្លៃដើមរូបមន្ត COGS & កាកសំណល់កិនសាក',
    questionEn: 'What is recipe ingredient depletion, barista espresso dial-in loss & variance?',
    questionKm: 'តើការប្រើប្រាស់គ្រឿងផ្សំរូបមន្ត BOM និងការកិនសាកម៉ាស៊ីនខាតបង់ប៉ុន្មាន?',
    recommendedTab: 'cogs',
    recommendedPreset: 'all',
    icon: 'Package',
    kpis: ['Total COGS ($)', 'COGS % of Revenue', 'Spoilage Logs', 'Critical Ingredients']
  },
  {
    id: 'PAYMENT_RECONCILIATION',
    step: 1,
    titleEn: 'Payment Tender & KHQR Audit',
    titleKm: 'ទូទាត់ប្រាក់ & ផ្ទៀងផ្ទាត់ Bakong KHQR',
    questionEn: 'How do Bakong KHQR, Cash, and Card tenders reconcile against the cash drawer?',
    questionKm: 'តើការទូទាត់តាម Bakong KHQR សាច់ប្រាក់ និងកាត ត្រូវគ្នានឹងថតប្រាក់យ៉ាងដូចម្តេច?',
    recommendedTab: 'payments',
    recommendedPreset: 'today',
    icon: 'CreditCard',
    kpis: ['Bakong KHQR %', 'Cash %', 'Card %', 'Cashless Adoption Rate']
  }
];

export class DataAnalysisPipeline {
  /**
   * STEP 1: DEFINE THE QUESTION
   * Establishes the hypothesis, scope, target KPIs, and filter boundary.
   */
  static defineQuestion(questionId = 'REVENUE_GROWTH', customFilters = {}) {
    const questionDef = BUSINESS_QUESTIONS.find(q => q.id === questionId) || BUSINESS_QUESTIONS[0];
    return {
      step: 1,
      stepName: 'Define the Question',
      questionId: questionDef.id,
      title: questionDef.titleEn,
      question: questionDef.questionEn,
      targetKpis: questionDef.kpis,
      recommendedTab: questionDef.recommendedTab,
      filters: {
        datePreset: customFilters.datePreset || questionDef.recommendedPreset,
        startDate: customFilters.startDate || '',
        endDate: customFilters.endDate || '',
        cashier: customFilters.cashier || 'all',
        category: customFilters.category || 'all',
        ...customFilters
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * STEP 2: COLLECT THE DATA
   * Ingests operational records from all store touchpoints (POS, Storefront, Shifts, Inventory).
   */
  static collectData({ orders = [], products = [], ingredients = [], shifts = [], customers = [] }) {
    const sources = [
      { name: 'POS Register Orders', count: orders.length, status: 'CONNECTED', type: 'Transactional' },
      { name: 'Menu Catalog Items', count: products.length, status: 'CONNECTED', type: 'Master Data' },
      { name: 'Raw Ingredients & BOM', count: ingredients.length, status: 'CONNECTED', type: 'Inventory' },
      { name: 'Barista Shift Ledgers', count: shifts.length, status: 'CONNECTED', type: 'Operational' },
      { name: 'Customer VIP Accounts', count: customers.length, status: 'CONNECTED', type: 'Loyalty' }
    ];

    return {
      step: 2,
      stepName: 'Collect the Data',
      rawOrders: orders,
      rawProducts: products,
      rawIngredients: ingredients,
      rawShifts: shifts,
      rawCustomers: customers,
      sources,
      totalRawRecords: orders.length + products.length + ingredients.length + shifts.length + customers.length,
      collectionTimestamp: new Date().toISOString(),
      syncHealthy: true
    };
  }

  /**
   * STEP 3: CLEAN THE DATA
   * Sanitizes, isolates customers, deduplicates, and validates data integrity.
   */
  static cleanData(collectedData, options = {}) {
    const { rawOrders = [], rawProducts = [], rawIngredients = [], rawShifts = [] } = collectedData;
    const auditLog = [];

    // Rule 1: Deduplication by unique ID
    const seenOrderIds = new Set();
    const deduplicatedOrders = [];
    rawOrders.forEach(o => {
      const key = o.id || o.orderNumber;
      if (!key) {
        auditLog.push({ rule: 'NULL_ID_REMOVED', desc: 'Dropped order with missing ID' });
        return;
      }
      if (!seenOrderIds.has(key)) {
        seenOrderIds.add(key);
        deduplicatedOrders.push(o);
      } else {
        auditLog.push({ rule: 'DUPLICATE_REMOVED', desc: `Removed duplicate order ${key}` });
      }
    });

    // Rule 2: Clean Items & Numerical Integrity
    let cleanedOrders = deduplicatedOrders.map(o => {
      const sanitizedItems = (o.items || []).filter(it => it && (it.name || it.productName) && Number(it.price || it.unitPrice || 0) >= 0);
      const subtotal = Number(o.subtotal || o.total || 0);
      const discount = Number(o.discount || 0);
      const tax = Number(o.tax || 0);
      const total = Number(o.total || (subtotal - discount + tax));

      return {
        ...o,
        items: sanitizedItems,
        subtotal: isNaN(subtotal) ? 0 : subtotal,
        discount: isNaN(discount) ? 0 : discount,
        tax: isNaN(tax) ? 0 : tax,
        total: isNaN(total) ? 0 : total,
        paymentMethod: (o.paymentMethod || 'CASH').toUpperCase() === 'QR_CODE' ? 'KHQR' : (o.paymentMethod || 'CASH').toUpperCase()
      };
    });

    // Rule 3: Customer Isolation Check (Filter strictly if customer query is provided)
    if (options.customerId || options.customerEmail || options.customerPhone) {
      const targetId = options.customerId ? String(options.customerId).trim() : null;
      const targetEmail = options.customerEmail ? options.customerEmail.toLowerCase().trim() : null;
      const targetPhone = options.customerPhone ? options.customerPhone.replace(/[^0-9]/g, '') : null;

      cleanedOrders = cleanedOrders.filter(o => {
        const idMatch = targetId && o.customerId && String(o.customerId) === targetId;
        const emailMatch = targetEmail && o.customerEmail && o.customerEmail.toLowerCase().trim() === targetEmail;
        const oPhone = (o.customerPhone || '').replace(/[^0-9]/g, '');
        const phoneMatch = targetPhone && oPhone && targetPhone.length >= 8 && oPhone.length >= 8 &&
                           targetPhone.slice(-8) === oPhone.slice(-8);
        return idMatch || emailMatch || phoneMatch;
      });
      auditLog.push({ rule: 'CUSTOMER_ISOLATION_APPLIED', desc: `Isolated ${cleanedOrders.length} orders strictly for customer identity` });
    }

    // Rule 4: Exclude Refunded/Voided Transactions from active revenue aggregations
    const activeOrders = cleanedOrders.filter(o => o.status !== 'REFUNDED' && o.status !== 'VOIDED');
    const refundedOrders = cleanedOrders.filter(o => o.status === 'REFUNDED' || o.status === 'VOIDED');

    if (refundedOrders.length > 0) {
      auditLog.push({ rule: 'REFUNDS_SEGREGATED', desc: `Isolated ${refundedOrders.length} refunded orders from active sales` });
    }

    // Rule 5: Exchange Rate Consistency
    const khrRate = options.exchangeRate || 4100;

    const dataHealthScore = Math.min(100, Math.round(100 - (auditLog.filter(a => a.rule.includes('REMOVED')).length * 2)));

    return {
      step: 3,
      stepName: 'Clean the Data',
      cleanedOrders: activeOrders,
      refundedOrders,
      cleanedProducts: rawProducts,
      cleanedIngredients: rawIngredients,
      cleanedShifts: rawShifts,
      exchangeRate: khrRate,
      dataHealthScore,
      auditLog,
      validationSummary: {
        totalIngested: rawOrders.length,
        totalCleaned: activeOrders.length,
        refundsIsolated: refundedOrders.length,
        nullsRepaired: auditLog.length,
        status: dataHealthScore >= 90 ? 'CLEAN_VERIFIED' : 'ACCEPTABLE'
      }
    };
  }

  /**
   * STEP 4: ANALYZE THE DATA
   * Executes statistical computations, profit margins, hourly moving averages, and rankings.
   */
  static analyzeData(cleanedData, questionDef = {}) {
    const { cleanedOrders = [], cleanedProducts = [], cleanedIngredients = [], exchangeRate = 4100 } = cleanedData;

    // Financial Metrics
    const grossSales = cleanedOrders.reduce((sum, o) => sum + (o.subtotal || o.total || 0), 0);
    const totalDiscounts = cleanedOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
    const totalTax = cleanedOrders.reduce((sum, o) => sum + (o.tax || 0), 0);
    const netSales = cleanedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const customerCount = cleanedOrders.length;
    const averageOrderValue = customerCount > 0 ? netSales / customerCount : 0;

    // Cost of Goods Sold (COGS) Estimation & Profitability
    let totalCogs = 0;
    const productSalesMap = {};

    cleanedOrders.forEach(o => {
      (o.items || []).forEach(it => {
        const pName = it.name || it.productName || 'Unknown';
        const qty = Number(it.quantity || it.qty || 1);
        const price = Number(it.price || it.unitPrice || 0);
        const lineTotal = price * qty;

        // Find product master for BOM cost
        const prod = cleanedProducts.find(p => p.name === pName || p.id === it.productId);
        const unitCost = prod && prod.cost !== undefined ? Number(prod.cost) : price * 0.35;
        const lineCogs = unitCost * qty;
        totalCogs += lineCogs;

        if (!productSalesMap[pName]) {
          productSalesMap[pName] = {
            name: pName,
            nameKm: prod?.nameKm || pName,
            category: prod?.category || 'General',
            unitsSold: 0,
            revenue: 0,
            cogs: 0,
            unitCost,
            retailPrice: price
          };
        }
        productSalesMap[pName].unitsSold += qty;
        productSalesMap[pName].revenue += lineTotal;
        productSalesMap[pName].cogs += lineCogs;
      });
    });

    const grossProfit = netSales - totalCogs;
    const grossMarginPct = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
    const cogsPct = netSales > 0 ? (totalCogs / netSales) * 100 : 0;

    // Product Ranking (Pareto 80/20 Analysis)
    const productRankings = Object.values(productSalesMap).map(p => {
      const margin = p.revenue > 0 ? ((p.revenue - p.cogs) / p.revenue) * 100 : 0;
      return {
        ...p,
        profitMarginPct: Math.round(margin),
        revenueKHR: Math.round(p.revenue * exchangeRate)
      };
    }).sort((a, b) => b.revenue - a.revenue);

    // Hourly Distribution Curve
    const hourlyBuckets = {};
    for (let h = 6; h <= 22; h++) {
      const label = `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
      hourlyBuckets[h] = { hour: h, time: label, orders: 0, revenue: 0 };
    }

    cleanedOrders.forEach(o => {
      const d = new Date(o.createdAt || Date.now());
      const h = d.getHours();
      if (hourlyBuckets[h]) {
        hourlyBuckets[h].orders += 1;
        hourlyBuckets[h].revenue += (o.total || 0);
      }
    });

    const hourlyDistribution = Object.values(hourlyBuckets);
    const peakHour = [...hourlyDistribution].sort((a, b) => b.orders - a.orders)[0] || { time: '8 AM', orders: 0 };

    // Tender / Payment Breakdown
    const paymentBreakdown = { KHQR: 0, CASH: 0, CARD: 0 };
    cleanedOrders.forEach(o => {
      const m = o.paymentMethod || 'CASH';
      if (paymentBreakdown[m] !== undefined) {
        paymentBreakdown[m] += (o.total || 0);
      } else {
        paymentBreakdown.CASH += (o.total || 0);
      }
    });

    const totalTenders = (paymentBreakdown.KHQR + paymentBreakdown.CASH + paymentBreakdown.CARD) || 1;
    const cashlessRate = (((paymentBreakdown.KHQR + paymentBreakdown.CARD) / totalTenders) * 100).toFixed(1);

    return {
      step: 4,
      stepName: 'Analyze the Data',
      metrics: {
        grossSales: Math.round(grossSales * 100) / 100,
        netSales: Math.round(netSales * 100) / 100,
        netSalesKHR: Math.round(netSales * exchangeRate),
        totalDiscounts: Math.round(totalDiscounts * 100) / 100,
        totalTax: Math.round(totalTax * 100) / 100,
        totalCogs: Math.round(totalCogs * 100) / 100,
        grossProfit: Math.round(grossProfit * 100) / 100,
        grossMarginPct: Math.round(grossMarginPct * 10) / 10,
        cogsPct: Math.round(cogsPct * 10) / 10,
        customerCount,
        averageOrderValue: Math.round(averageOrderValue * 100) / 100,
        cashlessRate,
        peakHour: peakHour.time,
        peakHourOrders: peakHour.orders
      },
      productRankings,
      top5Products: productRankings.slice(0, 5),
      hourlyDistribution,
      paymentBreakdown,
      analysisTimestamp: new Date().toISOString()
    };
  }

  /**
   * STEP 5: VISUALIZE AND SHARE YOUR FINDINGS
   * Formats analytics into interactive visual components, export tables, and sharing payloads.
   */
  static visualizeAndShare(analysisOutput, options = {}) {
    const { metrics, productRankings = [], hourlyDistribution = [], paymentBreakdown } = analysisOutput;

    // Structured Story & Takeaways
    const insights = [
      {
        type: 'FINANCIAL',
        headline: `Total Net Revenue: $${metrics.netSales.toLocaleString()} (${(metrics.grossMarginPct)}% Gross Margin)`,
        detail: `Generated across ${metrics.customerCount} settled guest tickets with an Average Order Value of $${metrics.averageOrderValue.toFixed(2)}.`
      },
      {
        type: 'PEAK_VELOCITY',
        headline: `Peak Sales Hour: ${metrics.peakHour} (${metrics.peakHourOrders} orders)`,
        detail: `Morning rush accounts for significant order velocity; schedule dual-barista staffing during this window.`
      },
      {
        type: 'PAYMENT_TREND',
        headline: `Cashless Adoption: ${metrics.cashlessRate}% of Total Revenue`,
        detail: `Bakong KHQR and Card transactions dominate, reducing cash drawer discrepancy risk.`
      }
    ];

    return {
      step: 5,
      stepName: 'Visualize and Share your Findings',
      insights,
      chartDatasets: {
        hourlyRevenueArea: hourlyDistribution.map(h => ({ name: h.time, sales: Math.round(h.revenue), orders: h.orders })),
        topProductsBar: productRankings.slice(0, 6).map(p => ({ name: p.name, revenue: Math.round(p.revenue), units: p.unitsSold })),
        tenderDonut: [
          { name: 'Bakong KHQR', value: Math.round(paymentBreakdown.KHQR), color: '#ef4444' },
          { name: 'Cash', value: Math.round(paymentBreakdown.CASH), color: '#10b981' },
          { name: 'Card', value: Math.round(paymentBreakdown.CARD), color: '#3b82f6' }
        ]
      },
      shareOptions: [
        { id: 'EXCEL_10_SHEET', label: 'Export 10-Sheet Master Excel (.xlsx)', icon: 'FileSpreadsheet' },
        { id: 'CSV_SUMMARY', label: 'Export Clean CSV Data (.csv)', icon: 'Download' },
        { id: 'PRINT_A4', label: 'Print Official 1-Page Summary (A4)', icon: 'Printer' },
        { id: 'Z_REPORT', label: 'Generate Shift Z-Report Receipt', icon: 'Receipt' }
      ]
    };
  }

  /**
   * FULL END-TO-END EXECUTION
   */
  static runCompletePipeline({ questionId = 'REVENUE_GROWTH', rawData, filters = {} }) {
    const step1 = this.defineQuestion(questionId, filters);
    const step2 = this.collectData(rawData);
    const step3 = this.cleanData(step2, { exchangeRate: filters.exchangeRate || 4100 });
    const step4 = this.analyzeData(step3, step1);
    const step5 = this.visualizeAndShare(step4);

    return {
      pipelineSuccess: true,
      step1_defineQuestion: step1,
      step2_collectData: step2,
      step3_cleanData: step3,
      step4_analyzeData: step4,
      step5_visualizeAndShare: step5
    };
  }
}
