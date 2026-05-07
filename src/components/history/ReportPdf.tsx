"use client";

import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { numberFormatter } from "@/lib/format";
import { formatDateTime, isReportPayload } from "@/lib/history";
import type { HistoryEntry, PrintConfig } from "@/types/history";

Font.register({
  family: "Cairo",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/cairo/v31/SLXgc1nY6HkvangtZmpQdkhzfH5lkSs2SgRjCAGMQ1z0hOA-W1Q.ttf",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/cairo/v31/SLXgc1nY6HkvangtZmpQdkhzfH5lkSs2SgRjCAGMQ1z0hAc5W1Q.ttf",
      fontWeight: 700,
    },
  ],
});

const formatMoneyPdf = (value: number) =>
  `${numberFormatter.format(value)} د.م`;

const pdfStyles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: "Cairo",
    color: "#0f172a",
    direction: "rtl",
    textAlign: "right",
  },
  headerCard: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    backgroundColor: "#ffffff",
  },
  headerRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  headerMeta: {
    fontSize: 10,
    color: "#64748b",
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    marginTop: 2,
  },
  chip: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontSize: 9,
    marginLeft: 4,
    marginBottom: 4,
  },
  chipPrimary: {
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
  },
  chipMuted: {
    backgroundColor: "#f1f5f9",
    color: "#475569",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  settingsCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    padding: 8,
  },
  settingsGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
  },
  settingsItem: {
    width: "50%",
    paddingLeft: 6,
    marginBottom: 4,
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
  },
  settingsItemWide: {
    width: "100%",
  },
  settingsLabel: {
    color: "#64748b",
    fontSize: 9,
    marginLeft: 4,
  },
  section: {
    marginTop: 12,
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: "#e0e7ff",
    backgroundColor: "#eef2ff",
    borderRadius: 12,
    padding: 10,
  },
  summaryGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
  },
  summaryItem: {
    width: "33%",
    paddingLeft: 6,
    marginBottom: 4,
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
  },
  summaryLabel: {
    color: "#4338ca",
    fontSize: 10,
    marginLeft: 4,
  },
  card: {
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    backgroundColor: "#f8fafc",
  },
  cardSuccess: {
    borderColor: "#bbf7d0",
    backgroundColor: "#f0fdf4",
  },
  cardInfo: {
    borderColor: "#e0e7ff",
    backgroundColor: "#eef2ff",
  },
  cardHeader: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0f172a",
  },
  badgeRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    marginTop: 4,
  },
  badge: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 8,
    color: "#ffffff",
    marginLeft: 4,
    marginBottom: 4,
    fontWeight: "bold",
  },
  badgeSuccess: {
    backgroundColor: "#22c55e",
  },
  badgeDanger: {
    backgroundColor: "#ef4444",
  },
  badgeWarning: {
    backgroundColor: "#f59e0b",
  },
  kvRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 3,
  },
  infoLabel: {
    color: "#64748b",
    marginLeft: 4,
  },
  alertRow: {
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  alertText: {
    fontSize: 9,
    color: "#b91c1c",
  },
  yearTotalRow: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 4,
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    alignItems: "center",
  },
  yearTotalLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0f172a",
    marginLeft: 6,
  },
  yearTotalValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0f172a",
  },
  totalsSection: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 8,
  },
  totalRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  totalLabel: {
    color: "#0f172a",
  },
  totalValue: {
    fontWeight: "bold",
  },
  totalValueWarning: {
    fontWeight: "bold",
    color: "#ea580c",
  },
  declarationTotalRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    borderRadius: 8,
    backgroundColor: "#fef2f2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
  },
  declarationTotalText: {
    color: "#b91c1c",
    fontWeight: "bold",
  },
  grandTotalRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#4f46e5",
    marginTop: 6,
  },
  grandTotalLabel: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  grandTotalValue: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    padding: 10,
  },
  emptyText: {
    color: "#475569",
  },
  footerCard: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    padding: 8,
  },
  footerText: {
    fontSize: 10,
    color: "#475569",
  },
});

type ReportPdfProps = {
  entry: HistoryEntry;
  printConfig: PrintConfig;
};

export function ReportPdf({ entry, printConfig }: ReportPdfProps) {
  const payload = isReportPayload(entry.payload) ? entry.payload : null;
  const currentYear = payload
    ? new Date(payload.input.paymentDate).getFullYear()
    : null;
  const excludedYears = payload?.input.excludedYears ?? [];

  const settingsItems = [
    { label: "الجماعة", value: printConfig.communeName },
    { label: "الإقليم/العمالة", value: printConfig.provinceName },
    { label: "المصلحة", value: printConfig.serviceName },
    { label: "الهاتف", value: printConfig.phone },
    { label: "العنوان", value: printConfig.address, fullWidth: true },
  ].filter((item) => item.value && item.value.trim().length > 0);

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <View style={pdfStyles.headerCard}>
          <View style={pdfStyles.headerRow}>
            <Text style={pdfStyles.headerTitle}>نتائج الحساب</Text>
            <View style={pdfStyles.chipRow}>
              <Text style={[pdfStyles.chip, pdfStyles.chipPrimary]}>
                المرجع: {entry.reference}
              </Text>
              <Text style={[pdfStyles.chip, pdfStyles.chipMuted]}>
                الحالة: {entry.status}
              </Text>
            </View>
          </View>
          <Text style={pdfStyles.headerMeta}>
            {entry.title} • {formatDateTime(entry.createdAt)}
          </Text>

          {settingsItems.length > 0 && (
            <View style={pdfStyles.settingsCard}>
              <View style={pdfStyles.settingsGrid}>
                {settingsItems.map((item) => (
                  <View
                    key={item.label}
                    style={[
                      pdfStyles.settingsItem,
                      ...(item.fullWidth ? [pdfStyles.settingsItemWide] : []),
                    ]}
                  >
                    <Text style={pdfStyles.settingsLabel}>{item.label}:</Text>
                    <Text>{item.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {payload ? (
          <>
            <View style={pdfStyles.section}>
              <View style={pdfStyles.summaryCard}>
                <View style={pdfStyles.summaryGrid}>
                  <View style={pdfStyles.summaryItem}>
                    <Text style={pdfStyles.summaryLabel}>المساحة</Text>
                    <Text>{payload.input.surface} م²</Text>
                  </View>
                  <View style={pdfStyles.summaryItem}>
                    <Text style={pdfStyles.summaryLabel}>المنطقة</Text>
                    <Text>{payload.input.defaultZoneName}</Text>
                  </View>
                  {currentYear !== null && (
                    <View style={pdfStyles.summaryItem}>
                      <Text style={pdfStyles.summaryLabel}>السنوات</Text>
                      <Text>
                        {payload.input.startYear} - {currentYear}
                      </Text>
                    </View>
                  )}
                  {excludedYears.length > 0 && (
                    <View style={[pdfStyles.summaryItem, { width: "100%" }]}>
                      <Text style={pdfStyles.summaryLabel}>
                        سنوات مستثناة
                      </Text>
                      <Text>{excludedYears.join("، ")}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View style={pdfStyles.section}>
              {payload.result.yearlyDetails.map((detail) => {
                const cardStyle = detail.isExempt
                  ? [pdfStyles.card, pdfStyles.cardSuccess]
                  : [pdfStyles.card, pdfStyles.cardInfo];

                return (
                  <View key={detail.year} style={cardStyle}>
                    <View style={pdfStyles.cardHeader}>
                      <Text style={pdfStyles.cardTitle}>سنة {detail.year}</Text>
                      <View style={pdfStyles.badgeRow}>
                        {detail.isExempt && (
                          <Text
                            style={[pdfStyles.badge, pdfStyles.badgeSuccess]}
                          >
                            إعفاء أقل من 200 د.م
                          </Text>
                        )}
                        {!detail.declarationFiled && (
                          <Text
                            style={[pdfStyles.badge, pdfStyles.badgeDanger]}
                          >
                            بدون تصريح
                          </Text>
                        )}
                        {!detail.declarationFiled && !detail.declarationDue && (
                          <Text
                            style={[pdfStyles.badge, pdfStyles.badgeWarning]}
                          >
                            مهلة التصريح لم تنته بعد
                          </Text>
                        )}
                      </View>
                    </View>
                    <View style={pdfStyles.kvRow}>
                      <Text style={pdfStyles.infoLabel}>المنطقة</Text>
                      <Text>{detail.zoneName}</Text>
                    </View>
                    <View style={pdfStyles.kvRow}>
                      <Text style={pdfStyles.infoLabel}>سعر المتر</Text>
                      <Text>
                        {numberFormatter.format(detail.pricePerMeter)} د.م/م²
                      </Text>
                    </View>
                    <View style={pdfStyles.kvRow}>
                      <Text style={pdfStyles.infoLabel}>المبلغ الأساسي</Text>
                      <Text>{formatMoneyPdf(detail.base)}</Text>
                    </View>
                    {!detail.isExempt && (
                      <>
                        <View style={pdfStyles.kvRow}>
                          <Text style={pdfStyles.infoLabel}>الأشهر</Text>
                          <Text>{detail.monthsDiff} شهر</Text>
                        </View>
                        <View style={pdfStyles.kvRow}>
                          <Text style={pdfStyles.infoLabel}>نسبة الذعيرة</Text>
                          <Text>{detail.rate.toFixed(2)}%</Text>
                        </View>
                        <View style={pdfStyles.kvRow}>
                          <Text style={pdfStyles.infoLabel}>مبلغ الذعيرة</Text>
                          <Text>{formatMoneyPdf(detail.penalty)}</Text>
                        </View>
                      </>
                    )}
                    {detail.declarationFine > 0 && (
                      <View style={pdfStyles.alertRow}>
                        <Text style={pdfStyles.alertText}>
                          {`غرامة التصريح: ${formatMoneyPdf(
                            detail.declarationFine,
                          )} (15% = ${formatMoneyPdf(
                            detail.calculatedDeclarationFine,
                          )})`}
                        </Text>
                      </View>
                    )}
                    <View style={pdfStyles.yearTotalRow}>
                      <Text style={pdfStyles.yearTotalLabel}>
                        المجموع السنوي
                      </Text>
                      <Text style={pdfStyles.yearTotalValue}>
                        {formatMoneyPdf(detail.total + detail.declarationFine)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={pdfStyles.section}>
              <View style={pdfStyles.totalsSection}>
                <View style={pdfStyles.totalRow}>
                  <Text style={pdfStyles.totalLabel}>إجمالي الأساس</Text>
                  <Text style={pdfStyles.totalValue}>
                    {formatMoneyPdf(payload.result.totalBase)}
                  </Text>
                </View>
                <View style={pdfStyles.totalRow}>
                  <Text style={pdfStyles.totalLabel}>إجمالي الذعائر</Text>
                  <Text style={pdfStyles.totalValueWarning}>
                    {formatMoneyPdf(payload.result.totalPenalty)}
                  </Text>
                </View>
                {payload.result.declarationFines > 0 && (
                  <View style={pdfStyles.declarationTotalRow}>
                    <Text style={pdfStyles.declarationTotalText}>
                      إجمالي غرامات التصريح
                    </Text>
                    <Text style={pdfStyles.declarationTotalText}>
                      {formatMoneyPdf(payload.result.declarationFines)}
                    </Text>
                  </View>
                )}
                <View style={pdfStyles.grandTotalRow}>
                  <Text style={pdfStyles.grandTotalLabel}>الإجمالي النهائي</Text>
                  <Text style={pdfStyles.grandTotalValue}>
                    {formatMoneyPdf(payload.result.grandTotal)}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <View style={pdfStyles.section}>
            <View style={pdfStyles.emptyCard}>
              <Text style={pdfStyles.emptyText}>
                {entry.details ?? "لا توجد تفاصيل متاحة."}
              </Text>
            </View>
          </View>
        )}

        {printConfig.footerNote.trim().length > 0 && (
          <View style={pdfStyles.footerCard}>
            <Text style={pdfStyles.footerText}>{printConfig.footerNote}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}
