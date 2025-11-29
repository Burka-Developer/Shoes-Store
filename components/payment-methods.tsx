"use client"

import React from "react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { CreditCard, Building, Shield, Banknote } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

type PaymentMethod = "paytabs" | "marouf" | "card" | "cod"

interface PaymentMethodsProps {
	selectedMethod: PaymentMethod
	onMethodChange: (value: PaymentMethod) => void
}

function PaymentMethodsComponent({ selectedMethod, onMethodChange }: PaymentMethodsProps) {
	const { t } = useLanguage()
	
	return (
		<div className="space-y-4">
			<RadioGroup value={selectedMethod} onValueChange={(v) => onMethodChange(v as PaymentMethod)} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
				<Label
					htmlFor="paytabs"
					className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 sm:p-5 transition-colors min-h-[72px] touch-manipulation ${
						selectedMethod === "paytabs" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
					}`}
				>
					<RadioGroupItem value="paytabs" id="paytabs" className="sr-only" />
					<Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
					<div className="min-w-0">
						<div className="font-medium text-sm sm:text-base">{t("paytabs")}</div>
						<div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{t("paytabsDesc")}</div>
					</div>
				</Label>

				<Label
					htmlFor="marouf"
					className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 sm:p-5 transition-colors min-h-[72px] touch-manipulation ${
						selectedMethod === "marouf" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
					}`}
				>
					<RadioGroupItem value="marouf" id="marouf" className="sr-only" />
					<Building className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
					<div className="min-w-0">
						<div className="font-medium text-sm sm:text-base">{t("marouf")}</div>
						<div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{t("maroufDesc")}</div>
					</div>
				</Label>

				<Label
					htmlFor="card"
					className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 sm:p-5 transition-colors min-h-[72px] touch-manipulation ${
						selectedMethod === "card" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
					}`}
				>
					<RadioGroupItem value="card" id="card" className="sr-only" />
					<CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
					<div className="min-w-0">
						<div className="font-medium text-sm sm:text-base">{t("card")}</div>
						<div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{t("cardDesc")}</div>
					</div>
				</Label>

				<Label
					htmlFor="cod"
					className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 sm:p-5 transition-colors min-h-[72px] touch-manipulation ${
						selectedMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
					}`}
				>
					<RadioGroupItem value="cod" id="cod" className="sr-only" />
					<Banknote className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
					<div className="min-w-0">
						<div className="font-medium text-sm sm:text-base">{t("cashOnDelivery")}</div>
						<div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{t("cashOnDeliveryDesc")}</div>
					</div>
				</Label>
			</RadioGroup>
		</div>
	)
}

export default PaymentMethodsComponent
export const PaymentMethods = PaymentMethodsComponent
