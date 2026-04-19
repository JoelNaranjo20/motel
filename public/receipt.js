exports.generateReceipt = (transaction) => {
    const args = process.argv[2] || ''
    const path = args.includes('=') ? args.split('=')[1] : ''
    let products = transaction.products || []
    const business = transaction.business || {}

    const formater = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    })

    const formatDate = (date) => {
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`
    }

    const formatTime = (date) => {
        let hours = date.getHours();
        let minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'p. m.' : 'a. m.';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        minutes = minutes < 10 ? '0' + minutes : minutes;
        return hours + ':' + minutes + ' ' + ampm;
    }

    const padTime = (num) => String(num).padStart(2, '0');

    // Filter valid products
    products = products.filter(p => p.quantity > 0 && p.price > 0);

    // Build product rows for table
    const productRows = products.map((product) => {
        return [{
            type: 'text',
            value: product.product_name || product.name || '',
            style: { fontSize: "1.1em", textAlign: "left", padding: "0", paddingLeft: "5px", margin: "0", fontFamily: "Arial, sans-serif", width: "45%" }
        },
        {
            type: 'text',
            value: `${product.quantity}`,
            style: { fontSize: "1.1em", textAlign: "left", padding: "0", paddingLeft: "5px", margin: "0", fontFamily: "Arial, sans-serif", width: "15%" }
        },
        {
            type: 'text',
            value: `${formater.format(product.price)}`,
            style: { fontSize: "1.1em", textAlign: "left", padding: "0", paddingLeft: "5px", margin: "0", fontFamily: "Arial, sans-serif", width: "40%" }
        }]
    })

    // Header Elements
    const elements = []

    // 1. Logo (Optional)
    // 1. Logo (Optional) - DISABLED by user request
    /*
    if (business.company_logo) {
        elements.push({
            type: 'image',
            path: path + '/logo.png', // Assuming logo.png is always kept in sync or we use absolute path if available? backend saves to logo.png in user data.
            position: 'center',
            width: '60px',
            height: '60px',
            style: { marginTop: "5px", marginBottom: "5px" }
        })
    }
    */

    // 2. Header Info
    // Ensure Business Name is displayed prominently
    if (business.company_name) {
        elements.push({
            type: 'text',
            value: business.company_name.toUpperCase(), // Force Uppercase for visibility
            style: { fontWeight: "bold", textAlign: 'center', fontSize: "1.8em", marginTop: "5px", fontFamily: "Arial, sans-serif" }
        })
    }
    if (business.company_address) {
        elements.push({
            type: 'text',
            value: business.company_address,
            style: { textAlign: 'center', fontSize: "1.8em", marginTop: "0", fontFamily: "Arial, sans-serif" }
        })
    }
    if (business.company_address2) {
        elements.push({
            type: 'text',
            value: business.company_address2,
            style: { textAlign: 'center', fontSize: "1.1em", marginTop: "0", fontFamily: "Arial, sans-serif" }
        })
    }
    if (business.company_location) {
        elements.push({
            type: 'text',
            value: business.company_location,
            style: { textAlign: 'center', fontSize: "1.1em", marginTop: "0", fontFamily: "Arial, sans-serif" }
        })
    }

    // 3. Room Info
    elements.push({
        type: 'text',
        value: `No. de habitación = ${transaction.room_serial || transaction.room_name?.replace('Habitacion ', '') || ''}`,
        style: { fontSize: "1.3em", textAlign: "center", marginBottom: "5px", marginTop: "5px", fontFamily: "Arial, sans-serif", fontWeight: "bold" }
    })

    // 4. Details Table (KV pairs, clean layout)
    const timeTotal = `${transaction.time_details[0]}:${padTime(transaction.time_details[1])}`; // H:MM

    const detailsBody = [
        [{ value: "Fecha entrada:", align: "left" }, { value: formatDate(new Date(transaction.opened_at)), align: "left" }],
        [{ value: "Hora entrada:", align: "left" }, { value: formatTime(new Date(transaction.opened_at)), align: "left" }],
        [{ value: "Hora salida:", align: "left" }, { value: formatTime(new Date(transaction.closed_at)), align: "left" }],
        [{ value: "Tiempo:", align: "left" }, { value: timeTotal, align: "left" }],
        [{ value: "Tarifa:", align: "left" }, { value: `${transaction.time_details[0]} hrs y ${transaction.time_details[2]} fracs`, align: "left" }],
        [{ value: "Subtotal x ocupación", align: "left" }, { value: formater.format(transaction.total_time_cost), align: "left" }]
    ];

    detailsBody.forEach(row => {
        // Highlight "Hora salida"
        const isExitTime = row[0].value.toLowerCase().includes('hora salida') || row[0].value.toLowerCase().includes('hora impresion');
        const fontSize = isExitTime ? "1.6em" : "1.1em";
        const fontWeight = isExitTime ? "bold" : "normal";

        elements.push({
            type: 'table',
            style: { borderSpacing: 0, width: "100%", marginBottom: "0" },
            tableBody: [[
                { type: 'text', value: row[0].value, style: { textAlign: row[0].align, fontSize: fontSize, fontWeight: fontWeight, fontFamily: "Arial, sans-serif", width: "55%", paddingRight: "5px" } },
                { type: 'text', value: row[1].value, style: { textAlign: row[1].align, fontSize: fontSize, fontWeight: fontWeight, fontFamily: "Arial, sans-serif", width: "45%", paddingLeft: "5px" } }
            ]],
            tableBodyStyle: { padding: "0" }
        })
    });

    elements.push({ type: 'text', value: ' ', style: { marginBottom: "5px" } }); // Spacer

    // 5. Products Table header
    if (productRows.length > 0) {
        elements.push({
            type: 'table',
            style: { width: "100%", marginBottom: "2px" },
            tableBody: [[
                { type: 'text', value: 'DETALLE', style: { textAlign: 'left', paddingLeft: "5px", fontWeight: 'bold', fontSize: "1.1em", fontFamily: "Arial, sans-serif", width: "45%" } },
                { type: 'text', value: 'CAN.', style: { textAlign: 'left', paddingLeft: "5px", fontWeight: 'bold', fontSize: "1.1em", fontFamily: "Arial, sans-serif", width: "15%" } },
                { type: 'text', value: 'PRECIO', style: { textAlign: 'left', paddingLeft: "5px", fontWeight: 'bold', fontSize: "1.1em", fontFamily: "Arial, sans-serif", width: "40%" } }
            ]]
        })

        // Products rows
        elements.push({
            type: 'table',
            style: { width: "100%", marginBottom: "15px" },
            tableBody: productRows
        })
    }

    // 6. TOTAL Section
    // Calculate total based on positive products/prices only
    const calculateSafeTotal = () => {
        let total = 0;
        // Add time cost first (assuming it is always positive/valid)
        total += parseFloat(transaction.total_time_cost || 0);

        // Add products
        if (products && products.length > 0) {
            products.forEach(p => {
                const price = parseFloat(p.price || 0);
                const qty = parseFloat(p.quantity || 0);
                if (price > 0 && qty > 0) {
                    total += price * qty;
                }
            });
        }
        return total;
    };

    const safeTotal = calculateSafeTotal();

    elements.push({
        type: 'table',
        style: { width: "100%", marginTop: "10px", marginBottom: "20px" },
        tableBody: [[
            { type: 'text', value: 'TOTAL', style: { textAlign: 'left', paddingRight: "5px", fontWeight: 'bold', fontSize: "1.4em", fontFamily: "Arial, sans-serif", width: "55%" } },
            { type: 'text', value: formater.format(safeTotal), style: { textAlign: 'left', paddingLeft: "5px", fontWeight: 'bold', fontSize: "1.4em", fontFamily: "Arial, sans-serif", width: "45%" } }
        ]]
    })

    // 7. Footer Tariff Info - Using table for better alignment
    const tariffRows = [
        { label: "Tarifa hora inicial:", value: formater.format(transaction.config?.hour_value || 0) },
        { label: "Tarifa frac. adicional:", value: formater.format(transaction.config?.fraction_value || 0) },
        { label: "Intervalo frac. adicional:", value: `${transaction.config?.fraction_time || 0}min` }
    ];

    tariffRows.forEach(row => {
        elements.push({
            type: 'table',
            style: { borderSpacing: 0, width: "100%", marginBottom: "0" },
            tableBody: [[
                { type: 'text', value: row.label, style: { textAlign: 'left', fontSize: "0.9em", fontFamily: "Arial, sans-serif", width: "55%", paddingRight: "5px" } },
                { type: 'text', value: row.value, style: { textAlign: 'left', fontSize: "0.9em", fontFamily: "Arial, sans-serif", width: "45%", paddingLeft: "5px" } }
            ]],
            tableBodyStyle: { padding: "0" }
        })
    });

    // 8. Bottom Spacer for cutting
    elements.push({ type: 'text', value: ' ', style: { marginBottom: "20px" } });
    elements.push({ type: 'text', value: '.', style: { color: "white", fontSize: "1px" } }); // Hidden point to force feeder

    return elements;
}