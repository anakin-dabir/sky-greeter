const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'index.jsx');
const tempFile = path.join(__dirname, 'temp.jsx');

const content = fs.readFileSync(targetFile, 'utf8');
const lines = content.split('\n');

const startIndex = lines.findIndex(l => l.includes('export function DashboardBooking()'));
const topLines = lines.slice(0, startIndex);
const newContentLines = fs.readFileSync(tempFile, 'utf8');

// Also update imports
let top = topLines.join('\n');
top = top.replace('import { Eye, Edit, Calendar, Loader2 } from "lucide-react";', 'import { Eye, Edit, Calendar, Loader2, ChevronLeft, ChevronRight, X, RefreshCw, Briefcase, Lock, User, Star, MapPin } from "lucide-react";\nimport { Link, useNavigate } from "react-router";');

const finalContent = top + '\n\n' + newContentLines;
fs.writeFileSync(targetFile, finalContent);
console.log('Done replacing content');
