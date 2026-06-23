import React from 'react';
import { useIsMobile } from '../hooks/useIsMobile';
import DesktopWorkspace from '../components/desktop/WorkspaceLayout';
import MobileWorkspace from '../components/mobile/WorkspaceLayout';

export default function Workspace() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileWorkspace /> : <DesktopWorkspace />;
}