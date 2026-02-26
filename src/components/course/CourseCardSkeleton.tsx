import { Card } from '@/src/components/ui/Card';
import { Skeleton } from '@/src/components/ui/Skeleton';
import React from 'react';
import { View } from 'react-native';

export function CourseCardSkeleton() {
  return (
    <Card className="p-4 mb-4">
      <View className="flex-row">
        {/* Thumbnail skeleton */}
        <Skeleton width={100} height={100} borderRadius={8} className="mr-4" />
        
        {/* Content skeleton */}
        <View className="flex-1">
          <Skeleton width="80%" height={20} className="mb-2" />
          <Skeleton width="60%" height={16} className="mb-2" />
          <Skeleton width="100%" height={14} className="mb-3" />
          <View className="flex-row items-center">
            <Skeleton width={60} height={20} borderRadius={12} className="mr-2" />
            <Skeleton width={50} height={20} borderRadius={12} />
          </View>
        </View>
      </View>
    </Card>
  );
}
