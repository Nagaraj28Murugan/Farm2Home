
import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

interface PriceTrendProps {
  data: number[];
}

export const PriceTrend: React.FC<PriceTrendProps> = ({ data }) => {
  const chartData = data.map((val, i) => ({ price: val, day: i }));

  return (
    <div className="h-12 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#059669" 
            strokeWidth={2} 
            dot={false} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};