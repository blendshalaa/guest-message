'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AnalyticsData {
  totalMessages: number;
  autoSentPercentage: number;
  avgResponseTime: number;
  messagesByCategory: { category: string; count: number }[];
  messagesOverTime: { date: string; count: number; autoSent: number }[];
}

function fetchAnalytics() {
  return fetch('/api/analytics').then((res) => res.json());
}

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['analytics'],
    queryFn: fetchAnalytics,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading analytics...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No analytics data available yet.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Analytics</h1>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardDescription>Total Messages</CardDescription>
            <CardTitle className="text-3xl">{data.totalMessages}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Auto-Sent Percentage</CardDescription>
            <CardTitle className="text-3xl">{data.autoSentPercentage.toFixed(1)}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Avg Response Time</CardDescription>
            <CardTitle className="text-3xl">
              {data.avgResponseTime > 0 ? `${data.avgResponseTime}m` : 'N/A'}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Messages Over Time */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Messages Over Time (Last 30 Days)</CardTitle>
          <CardDescription>Track message volume and auto-send rate</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.messagesOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" name="Total Messages" />
              <Line type="monotone" dataKey="autoSent" stroke="#10b981" name="Auto-Sent" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Messages by Category */}
      <Card>
        <CardHeader>
          <CardTitle>Messages by Category</CardTitle>
          <CardDescription>See which types of questions guests ask most</CardDescription>
        </CardHeader>
        <CardContent>
          {data.messagesByCategory.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No category data available yet
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.messagesByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
