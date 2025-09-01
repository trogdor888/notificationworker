'use client';

import React from 'react';
import { NotificationContainer } from '.';
import { useNotificationConnection } from '../../hooks/useNotificationConnection';

export default function NotificationRoot() {
  // 建立 SSE 连接并监听通知
  useNotificationConnection();

  // 渲染通知容器（置于顶右角）
  return <NotificationContainer position="top-right" maxNotifications={5} />;
}