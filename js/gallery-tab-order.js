
(()=>{const order=['cov','hk','ded','pf','toc','hdr','hd','par','fonts','pgf','fn','themes'];const tabs=document.getElementById('galtabs'),panes=document.getElementById('galpanes');if(!tabs||!panes)return;for(const id of order){const b=tabs.querySelector('.gtab[data-id="'+id+'"]'),p=panes.querySelector('.gpane[data-id="'+id+'"]');if(b)tabs.append(b);if(p)panes.append(p)}})();

