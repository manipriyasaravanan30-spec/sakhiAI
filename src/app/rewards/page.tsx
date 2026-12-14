"use client";

import { useState, useEffect } from "react";
import { Gift, Award, TrendingUp, History, Shield, Ticket, ArrowRight, CheckCircle, AlertCircle, Clock, Car, Bus, CircleParking, ShieldAlert, Target, Lightbulb, Trophy } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

export default function RewardsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [pointsData, setPointsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPoints() {
      try {
        const userId = user?.id || "usr_citizen1";
        const response = await fetch(`/api/rewards/balance?userId=${encodeURIComponent(userId)}`);
        const data = await response.json();
        if (data.success) {
          setPointsData(data.data);
        }
      } catch (error) {
        console.error('Error fetching points:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPoints();
  }, [user?.id]);

  // Real database transactions from /api/rewards/balance
  const recentTransactions = (pointsData?.transactions || []).slice(0, 8).map((tx: any) => ({
    id: tx.id,
    description: tx.description,
    points: Number(tx.points ?? 0),
    date: new Date(tx.createdAt).toLocaleDateString(),
    type: tx.type,
  }));

  const availableRewards = [
    { id: 1, title: 'Traffic Challan Discount', description: 'Use points to reduce traffic fine amounts', icon: <Car className="h-8 w-8 text-blue-500 dark:text-blue-400" />, points: '1 point = ₹1 discount', link: '/rewards/challan' },
    { id: 2, title: 'Public Transport Pass', description: 'Discount on city bus monthly passes', icon: <Bus className="h-8 w-8 text-emerald-500 dark:text-emerald-400" />, points: '500 points = ₹50 discount', link: '#' },
    { id: 3, title: 'Parking Fee Waiver', description: 'Free parking in designated zones', icon: <CircleParking className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />, points: '100 points = 1 free hour', link: '#' },
    { id: 4, title: 'Safety Kit', description: 'Free emergency safety equipment', icon: <ShieldAlert className="h-8 w-8 text-rose-500 dark:text-rose-400" />, points: '1000 points = ₹100 kit', link: '#' },
  ];

  // Real pending reports and proposed recommendations from database
  const pendingItems: any[] = pointsData?.pendingItems || [];

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-8"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-foreground)]">
          {t("rewards_title")}
        </h1>
        <p className="text-lg text-[var(--color-muted-foreground)] mt-2">
          {t("rewards_subtitle")}
        </p>
      </div>

      {/* Points Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-8 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">{t("rewards_total_balance")}</p>
              <p className="text-5xl font-bold mt-2">
                {pointsData?.balance || 0}
              </p>
              <p className="text-sm mt-2 opacity-80">
                {t("rewards_value_inr")} ₹{pointsData?.balance || 0} INR
              </p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl">
              <Target className="h-14 w-14 text-amber-300" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs font-medium opacity-80">{t("rewards_total_earned")}</p>
              <p className="text-2xl font-bold mt-1">{pointsData?.totalEarned || 0}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs font-medium opacity-80">{t("rewards_total_redeemed")}</p>
              <p className="text-2xl font-bold mt-1">{pointsData?.totalRedeemed || 0}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs font-medium opacity-80">Verified Reports ({pointsData?.verifiedReportCount || 0})</p>
              <p className="text-2xl font-bold mt-1">{pointsData?.pointsBreakdown?.fromReports || 0} {t("pts")}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs font-medium opacity-80">Approved Ideas ({pointsData?.approvedRecommendationCount || 0})</p>
              <p className="text-2xl font-bold mt-1">{pointsData?.pointsBreakdown?.fromRecommendations || 0} {t("pts")}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:bg-emerald-950/20 dark:border-emerald-800">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">{t("rewards_how_earn")}</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                  {t("rewards_how_earn_desc")}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-6 dark:bg-blue-950/20 dark:border-blue-800">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">{t("rewards_how_redeem")}</p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  {t("rewards_how_redeem_desc")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Rewards */}
      <div>
        <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-4 flex items-center gap-2">
          <Gift className="h-5 w-5 text-indigo-500" />
          {t("rewards_available")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {availableRewards.map((reward) => (
            <Link key={reward.id} href={reward.link}>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 hover:shadow-lg transition-all cursor-pointer group">
                <div className="mb-3">{reward.icon}</div>
                <h3 className="font-semibold text-[var(--color-foreground)] group-hover:text-indigo-600 transition-colors">
                  {reward.title}
                </h3>
                <p className="text-xs text-[var(--color-muted-foreground)] mt-1 mb-2">
                  {reward.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {reward.points}
                  </span>
                  <ArrowRight className="h-4 w-4 text-indigo-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Expected Points from Pending Reports */}
      <div>
        <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-500" />
          {t("rewards_pending_title")}
        </h2>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:bg-amber-950/20 dark:border-amber-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-amber-900 dark:text-amber-100">
                <span className="font-semibold">
                  {pointsData?.pendingReportCount || 0} {t("rewards_pending_reports")} · {pointsData?.pendingRecommendationCount || 0} proposed ideas
                </span>
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                {t("rewards_expected_when_verified")} <span className="font-bold text-amber-800 dark:text-amber-200">{pointsData?.expectedPoints || 0} {t("pts")}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                +{pointsData?.expectedPoints || 0}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300">{t("rewards_potential")}</p>
            </div>
          </div>

          {pendingItems.length > 0 ? (
            <div className="space-y-3">
              {pendingItems.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-amber-100 dark:border-amber-900/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{report.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {report.category.replace(/_/g, ' ')} • {new Date(report.createdAt).toLocaleDateString()}
                        </p>
                        {report.type === 'recommendation' && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 font-medium inline-flex items-center gap-1">
                            <Lightbulb className="h-3 w-3" />
                            Recommendation
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 font-medium capitalize">
                      {report.status.replace(/_/g, ' ')}
                    </span>
                    <p className="text-xs font-bold mt-1 inline-flex items-center justify-end gap-1">
                      {report.expectedPoints === 1000 && <Trophy className="h-3 w-3 text-amber-500" />}
                      +{report.expectedPoints} {t("pts")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                No pending reports or ideas. Submit reports or ideas to earn points!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-4 flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-500" />
          {t("rewards_recent_activity")}
        </h2>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
          <div className="divide-y divide-[var(--color-border)]">
            {recentTransactions.length > 0 ? recentTransactions.map((activity: any) => (
              <div key={activity.id} className="p-4 flex items-center justify-between hover:bg-[var(--color-muted)] transition-colors">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    activity.points >= 0
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-300"
                      : "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300"
                  )}>
                    {activity.type === 'earned' ? <Award className="h-5 w-5" /> :
                     activity.type === 'bonus' ? <Gift className="h-5 w-5" /> :
                     <Ticket className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--color-foreground)]">
                      {activity.description}
                    </p>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      {activity.date}
                    </p>
                  </div>
                </div>
                <div className={cn(
                  "text-sm font-bold",
                  activity.points >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                )}>
                  {activity.points > 0 ? '+' : ''}{activity.points} {t("pts")}
                </div>
              </div>
            )) : (
              <div className="p-6 text-center text-sm text-[var(--color-muted-foreground)]">
                No points transactions yet. Verified reports and approved ideas will appear here.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <div className="flex items-start gap-4">
          <Shield className="h-6 w-6 text-indigo-500 mt-1" />
          <div>
            <h3 className="font-semibold text-[var(--color-foreground)] mb-2">
              {t("rewards_about_title")}
            </h3>
            <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
              {t("rewards_about_desc")}
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">{t("rewards_challan_cta_title")}</h3>
            <p className="text-sm opacity-90">
              {t("rewards_challan_cta_desc")}
            </p>
          </div>
          <Link href="/rewards/challan">
            <button className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg">
              {t("rewards_challan_cta_btn")}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}