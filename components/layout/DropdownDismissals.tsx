'use client';
import {useEffect} from 'react';
import {watchDropdownDetails} from '@/lib/ui/dropdown-dismiss';
export function DropdownDismissals(){useEffect(()=>watchDropdownDetails(document),[]);return null;}
