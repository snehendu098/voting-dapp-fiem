"use client";

import { useState, useCallback, useEffect } from "react";
import {
  castVote,
  getVoteCount,
  getAllProposals,
  CONTRACT_ADDRESS,
} from "@/hooks/contract";
import { AnimatedCard } from "@/components/ui/animated-card";
import { Spotlight } from "@/components/ui/spotlight";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Icons ────────────────────────────────────────────────────

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function VoteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function BarChartIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}

function UserIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

// ── Method Signature ─────────────────────────────────────────

function MethodSignature({
  name,
  params,
  returns,
  color,
}: {
  name: string;
  params: string;
  returns?: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3 font-mono text-sm">
      <span style={{ color }} className="font-semibold">fn</span>
      <span className="text-white/70">{name}</span>
      <span className="text-white/20 text-xs">{params}</span>
      {returns && (
        <span className="ml-auto text-white/15 text-[10px]">{returns}</span>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────

interface ContractUIProps {
  walletAddress: string | null;
  onConnect: () => void;
  isConnecting: boolean;
}

export default function ContractUI({ walletAddress, onConnect, isConnecting }: ContractUIProps) {
  const [error, setError] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  // Voting state
  const [proposals, setProposals] = useState<string[]>([]);
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [selectedProposal, setSelectedProposal] = useState<string>("");
  const [isVoting, setIsVoting] = useState(false);
  const [isLoadingProposals, setIsLoadingProposals] = useState(false);

  const truncate = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  // Load proposals and vote counts
  const loadProposals = useCallback(async () => {
    setIsLoadingProposals(true);
    try {
      const proposalList = await getAllProposals();
      setProposals(proposalList);

      // Load vote counts for each proposal
      const counts: Record<string, number> = {};
      for (const proposal of proposalList) {
        counts[proposal] = await getVoteCount(proposal);
      }
      setVoteCounts(counts);

      // Auto-select first proposal if none selected
      if (!selectedProposal && proposalList.length > 0) {
        setSelectedProposal(proposalList[0]);
      }
    } catch (err) {
      console.error("Failed to load proposals:", err);
    } finally {
      setIsLoadingProposals(false);
    }
  }, [selectedProposal]);

  // Load proposals on mount
  useEffect(() => {
    loadProposals();
  }, []);

  const handleVote = useCallback(async () => {
    if (!walletAddress) return setError("Connect wallet first");
    if (!selectedProposal) return setError("Select a proposal");
    setError(null);
    setIsVoting(true);
    setTxStatus("Awaiting signature...");
    try {
      await castVote(walletAddress, selectedProposal);
      setTxStatus("Vote recorded on-chain!");
      setHasVoted(true);
      // Refresh vote counts
      await loadProposals();
      setTimeout(() => setTxStatus(null), 5000);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Transaction failed";
      // Check if already voted
      if (errMsg.includes("Already voted") || errMsg.includes("already")) {
        setError("You have already voted in this poll");
        setHasVoted(true);
      } else {
        setError(errMsg);
      }
      setTxStatus(null);
    } finally {
      setIsVoting(false);
    }
  }, [walletAddress, selectedProposal, loadProposals]);

  // Calculate progress bar width
  const getProgressWidth = (count: number) => {
    const max = Math.max(...Object.values(voteCounts), 1);
    return `${(count / max) * 100}%`;
  };

  return (
    <div className="w-full max-w-2xl animate-fade-in-up-delayed">
      {/* Toasts */}
      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-[#f87171]/15 bg-[#f87171]/[0.05] px-4 py-3 backdrop-blur-sm animate-slide-down">
          <span className="mt-0.5 text-[#f87171]"><AlertIcon /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#f87171]/90">Error</p>
            <p className="text-xs text-[#f87171]/50 mt-0.5 break-all">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="shrink-0 text-[#f87171]/30 hover:text-[#f87171]/70 text-lg leading-none">&times;</button>
        </div>
      )}

      {txStatus && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#34d399]/15 bg-[#34d399]/[0.05] px-4 py-3 backdrop-blur-sm shadow-[0_0_30px_rgba(52,211,153,0.05)] animate-slide-down">
          <span className="text-[#34d399]">
            {txStatus.includes("on-chain") || txStatus.includes("recorded") ? <CheckIcon /> : <SpinnerIcon />}
          </span>
          <span className="text-sm text-[#34d399]/90">{txStatus}</span>
        </div>
      )}

      {/* Main Card */}
      <Spotlight className="rounded-2xl">
        <AnimatedCard className="p-0" containerClassName="rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c6cf0]/20 to-[#4fc3f7]/20 border border-white/[0.06]">
                <VoteIcon />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white/90">Voting Dapp</h3>
                <p className="text-[10px] text-white/25 font-mono mt-0.5">{truncate(CONTRACT_ADDRESS)}</p>
              </div>
            </div>
            <Badge variant="info" className="text-[10px]">Soroban</Badge>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Method signatures */}
            <div className="space-y-3">
              <MethodSignature name="vote" params="(voter: Address, proposal: Symbol)" color="#7c6cf0" />
              <MethodSignature name="get_votes" params="(proposal: Symbol)" returns="-> u32" color="#4fc3f7" />
              <MethodSignature name="get_proposals" params="()" returns="-> Vec<Symbol>" color="#34d399" />
            </div>

            {/* Loading state */}
            {isLoadingProposals && (
              <div className="flex items-center justify-center py-8">
                <SpinnerIcon />
                <span className="ml-2 text-sm text-white/40">Loading proposals...</span>
              </div>
            )}

            {/* Proposals list */}
            {!isLoadingProposals && proposals.length > 0 && (
              <div className="space-y-4">
                <div className="text-xs font-medium uppercase tracking-wider text-white/30">
                  Cast Your Vote
                </div>

                {proposals.map((proposal) => {
                  const count = voteCounts[proposal] || 0;
                  const isSelected = selectedProposal === proposal;
                  const progressWidth = getProgressWidth(count);

                  return (
                    <button
                      key={proposal}
                      onClick={() => !hasVoted && setSelectedProposal(proposal)}
                      disabled={hasVoted}
                      className={cn(
                        "w-full rounded-xl border p-4 text-left transition-all",
                        isSelected && !hasVoted
                          ? "border-[#7c6cf0]/40 bg-[#7c6cf0]/[0.08]"
                          : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]",
                        hasVoted && "cursor-not-allowed opacity-60"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-sm text-white/90">{proposal}</span>
                        <div className="flex items-center gap-2">
                          <BarChartIcon />
                          <span className="text-sm font-mono text-white/60">{count}</span>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: progressWidth,
                            background: isSelected
                              ? "linear-gradient(to right, #7c6cf0, #4fc3f7)"
                              : "#7c6cf0",
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* No proposals state */}
            {!isLoadingProposals && proposals.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-white/40">No proposals available</p>
                <p className="text-xs text-white/20 mt-1">The contract may need to be initialized</p>
              </div>
            )}

            {/* Already voted state */}
            {hasVoted && (
              <div className="flex items-center gap-3 rounded-xl border border-[#34d399]/20 bg-[#34d399]/[0.05] px-4 py-3">
                <span className="text-[#34d399]"><CheckIcon /></span>
                <span className="text-sm text-[#34d399]/80">You have already cast your vote</span>
              </div>
            )}

            {/* Vote button */}
            {walletAddress ? (
              <ShimmerButton
                onClick={handleVote}
                disabled={isVoting || hasVoted || !selectedProposal}
                shimmerColor="#7c6cf0"
                className="w-full"
              >
                {isVoting ? (
                  <><SpinnerIcon /> Casting Vote...</>
                ) : hasVoted ? (
                  <><CheckIcon /> Vote Recorded</>
                ) : (
                  <><VoteIcon /> Cast Vote</>
                )}
              </ShimmerButton>
            ) : (
              <button
                onClick={onConnect}
                disabled={isConnecting}
                className="w-full rounded-xl border border-dashed border-[#7c6cf0]/20 bg-[#7c6cf0]/[0.03] py-4 text-sm text-[#7c6cf0]/60 hover:border-[#7c6cf0]/30 hover:text-[#7c6cf0]/80 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <UserIcon className="inline mr-2" />
                Connect wallet to vote
              </button>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-white/[0.04] px-6 py-3 flex items-center justify-between">
            <p className="text-[10px] text-white/15">Voting Dapp &middot; Soroban</p>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7c6cf0]" />
              <span className="font-mono text-[9px] text-white/15">Anonymous Voting</span>
            </div>
          </div>
        </AnimatedCard>
      </Spotlight>
    </div>
  );
}