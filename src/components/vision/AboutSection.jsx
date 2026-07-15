import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ExternalLink, Info } from 'lucide-react';

export default function AboutSection() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="text-zinc-500 hover:text-[#00ff41] bg-transparent border border-zinc-800 hover:border-[#00ff41] font-mono text-xs uppercase tracking-wider px-4 py-2">
          <Info className="w-4 h-4 mr-2" />
          About Rewrite Labs
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[#0a0a0a] border-2 border-[#00ff41] max-w-2xl w-full font-mono">
        <DialogHeader>
          <DialogTitle className="text-2xl text-[#00ff41] uppercase tracking-wider glow-text">
            Built by Rewrite Labs
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 text-zinc-300">
          <div className="border-l-2 border-[#00ff41] pl-4 space-y-2">
            <p className="text-sm leading-relaxed">
              <span className="text-[#00ff41] font-bold">M Adhitya</span> is an AI Engineer who runs Rewrite Labs, his personal studio.
              He is the author of <span className="text-[#00ffff] italic">'The Rewrite,'</span> a manual on escaping the script
              and reprogramming human efficiency.
            </p>
            <p className="text-sm leading-relaxed">
              His work operates at the intersection of <span className="text-[#00ff41]">Computer Vision</span>,{' '}
              <span className="text-[#00ff41]">Deep Tech</span>, and <span className="text-[#00ff41]">Psychology</span>.
            </p>
          </div>
          <div className="pt-4 border-t border-zinc-800 flex flex-wrap gap-3">
            <a
              href="https://rewritelabs.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#00ff41] text-[#0a0a0a] font-bold uppercase text-xs tracking-wider hover:bg-[#00cc33] transition-all duration-300 shadow-[0_0_20px_rgba(0,255,65,0.5)]"
            >
              Visit Rewrite Labs
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href="mailto:rewritelabshq@gmail.com?subject=FocusVision%20Support"
              className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border border-zinc-700 text-zinc-300 font-bold uppercase text-xs tracking-wider hover:border-[#00ff41] hover:text-[#00ff41] transition-all duration-300"
            >
              Contact Support
            </a>
          </div>
          <div className="text-xs text-zinc-600 uppercase tracking-wider pt-4 border-t border-zinc-800">
            © 2026 Rewrite Labs. All Rights Reserved.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
