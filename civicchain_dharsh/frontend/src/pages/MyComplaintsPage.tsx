import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/contexts/AuthContext";

import { getMyIssues } from "@/services/api";

import CitizenHeader from "@/components/CitizenHeader";

import IssueCard from "@/components/IssueCard";



export default function MyComplaintsPage() {

  const { user } = useAuth();

  const { data: myIssuesData = { issues: [] }, isLoading } = useQuery({

    queryKey: ["my-issues"],

    queryFn: getMyIssues,

  });

  const myIssues = myIssuesData.issues || [];



  return (

    <div className="min-h-screen bg-background">

      <CitizenHeader issueListLength={myIssues.length} />

      <div className="container py-6">

        <h2 className="font-display text-2xl font-bold mb-6">My Complaints</h2>

        {isLoading ? (

          <div className="flex justify-center py-20">

            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />

          </div>

        ) : (

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {myIssues.map((issue: any) => (

              <IssueCard key={issue._id} issue={issue} />

            ))}

            {myIssues.length === 0 && (

              <div className="col-span-full py-20 text-center text-muted-foreground">

                No complaints found.

              </div>

            )}

          </div>

        )}

      </div>

    </div>

  );

}

