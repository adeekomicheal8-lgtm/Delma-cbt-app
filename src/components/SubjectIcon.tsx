import React from 'react';
import {
  Atom,
  BookOpenText,
  Calculator,
  Cpu,
  Dna,
  Feather,
  FlaskConical,
  Globe2,
  Landmark,
  Scale,
  Sprout,
  TrendingUp,
  BookOpen,
} from 'lucide-react';

interface SubjectIconProps {
  iconName: string;
  className?: string;
}

export const SubjectIcon: React.FC<SubjectIconProps> = ({ iconName, className = 'w-5 h-5' }) => {
  switch (iconName) {
    case 'Calculator':
      return <Calculator className={className} />;
    case 'BookOpenText':
      return <BookOpenText className={className} />;
    case 'Atom':
      return <Atom className={className} />;
    case 'FlaskConical':
      return <FlaskConical className={className} />;
    case 'Dna':
      return <Dna className={className} />;
    case 'Scale':
      return <Scale className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Globe2':
      return <Globe2 className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Feather':
      return <Feather className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};
