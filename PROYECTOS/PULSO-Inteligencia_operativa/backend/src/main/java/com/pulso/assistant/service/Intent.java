package com.pulso.assistant.service;

/**
 * Lista CERRADA de cosas que el asistente sabe hacer. Cada intención corresponde a una herramienta de
 * consulta de solo lectura. Es la barrera de seguridad: nada fuera de esta lista se ejecuta.
 */
public enum Intent {
    SALES_TODAY,
    SALES_LAST_7_DAYS,
    TOP_PRODUCTS,
    TOP_CATEGORY,
    LOW_STOCK_THRESHOLD,
    LOW_STOCK_MINIMUM,
    TOP_EXPENSES,
    RESTOCK,
    SALES_MONTH,
    UNKNOWN
}
