// Original teaching content, GATE 2027 CS Section 10. Reference pointers only.
(() => {
const entries=[];
const flow=(caption,...labels)=>({kind:'flow',caption,labels});
const graph=(caption,nodes,edges,directed=false)=>({kind:'graph',caption,directed,nodes:nodes.map(([id,label,x,y])=>({id,label,x,y})),edges:edges.map(([from,to,label])=>({from,to,...(label?{label}:{})}))});
const F=(expression,meaning)=>({expression,meaning});
const ref='Official GATE 2027 CS §10; uploaded Computer Networks GATE CS 2028 guide, core theory chapters 1–8; RFC Editor references where indicated.';
function add(id,title,goal,explanation,steps,diagram,headers,rows,formulas,rule,question,solution,answer,trap,practice,type='NAT-style',reference=''){
 entries.push({id:'cs-cn/'+id,title,goal,source:ref+(reference?' '+reference:''),prerequisites:['Binary numbers and basic arithmetic','Read the previous networking chapter where needed'],studio:[],chapters:[{title,explanation,steps,diagram,trace:{headers,rows},formulas,complexity:rule,exam:{type,question,steps:solution,answer,trap},practice}]});
}
add('layering/layering-and-protocol-stacks','Layering, encapsulation and protocol stacks','Follow a message through the protocol layers and distinguish hop-by-hop from end-to-end delivery.',
['A network is not a single operation. Imagine mailing a letter: the message, destination address and physical delivery are different tasks. Layering separates responsibilities. A layer offers a service upward and exchanges protocol messages with its peer on another machine. A protocol defines message formats and rules; a service specifies what the layer provides.',
'The OSI model names physical, data link, network, transport, session, presentation and application. Internet teaching models typically use physical, link, Internet/IP, transport and application; session and presentation functions often live in application software. Ethernet forwards frames using local addresses; IP routes packets across networks; TCP provides a reliable ordered byte stream between endpoints; UDP conveys datagrams without TCP reliability.',
'Encapsulation adds a header (and sometimes trailer) at each layer. The link header changes at router hops while IP destination normally stays the same; NAT is an exception. A router removes the incoming link frame, examines the IP header, decrements TTL and creates a new link frame. The receiver decapsulates in reverse order.'],
['Start with 100 application bytes.','Add a 20-byte TCP header, then a 20-byte IPv4 header (no options).','Assume 14-byte Ethernet header and 4-byte FCS; frame is 158 bytes, excluding preamble/interframe gap.','Receiver strips link, IP and TCP headers and delivers the original 100 bytes.'],
flow('Encapsulation of a 100-byte application message (headers included)', 'Application: 100 B','TCP segment: 120 B','IPv4 packet: 140 B','Ethernet frame: 158 B'),
['Layer','Added','Total'],[['Application','0 B','100 B'],['TCP','20 B','120 B'],['IPv4','20 B','140 B'],['Ethernet','18 B','158 B']],
[F('Efficiency = payload / total transmitted bytes','Count exactly the headers/trailers named in the question.')],
'IP delivery is best effort; TCP reliability is end-to-end. MAC addressing is normally hop-local. Physical signals, frames, packets and segments refer to different abstractions.',
'An application sends 500 bytes using TCP with 20-byte header, IPv4 with 20-byte header, and link overhead 18 bytes. What percentage of the frame is application data?',['TCP segment is 520 bytes.','IPv4 packet is 540 bytes; the frame is 558.','500/558 × 100 ≈ 89.61.'],'89.61%','Do not add a second copy of payload at every layer.',
[['Which layer selects a route between IP networks?','Network layer (IP).'],['Does a router normally replace the Ethernet header?','Yes, it encapsulates the packet for the next link.']]);
add('switching/circuit-packet-and-virtual-circuit-switching','Circuit, packet and virtual-circuit switching','Compare resource reservation and per-packet forwarding, including setup and pipelining.',
['Circuit switching reserves a path or capacity for the duration of a connection. Setup costs time, but after setup the reserved rate is predictable. Idle reserved capacity cannot automatically be used by another call. Packet switching shares links statistically: bursts are broken into packets, a switch forwards them when transmission capacity is available, and queueing can vary.',
'In datagram switching each packet carries a destination and can be routed independently. In virtual-circuit switching a setup establishes forwarding state; packets carry a short circuit/label identifier, following the established path while capacity may still be shared. A virtual circuit need not reserve a fixed bandwidth.',
'For store-and-forward switching, a complete packet must arrive before the next link begins sending it. For several equal packets on identical links, sending can overlap across links. Cut-through forwarding is different, and is not assumed unless the question says so.'],
['Split 3000 bits into three 1000-bit packets; ignore headers, propagation and queueing.','On two 1000 bit/s links the first packet reaches the intermediate node at t=1, destination at t=2.','While packet 1 travels on link 2, packet 2 uses link 1; packet 3 follows.','Last packet completes at t=4 s.'],
flow('Store-and-forward with overlap','t=0: P1 link 1','t=1: P2 link 1; P1 link 2','t=2: P3 link 1; P2 link 2','t=3: P3 link 2','t=4: complete'),
['Interval','Link 1','Link 2'],[['0–1','P1','idle'],['1–2','P2','P1'],['2–3','P3','P2'],['3–4','idle','P3']],
[F('T = (H + P − 1)L/R','H equal-rate store-and-forward links, P equal L-bit packets, no propagation/queueing/setup.')],
'Circuit setup and reservation are different from virtual circuit forwarding state. Packet splitting improves pipeline utilization but extra headers and queueing can offset gains.',
'Five equal packets, each 800 bits, go through three 400 bit/s links. Ignore overhead and propagation. Completion time?',['Serialization per packet is 800/400 = 2 s.','First packet uses three links: 6 s.','Four remaining packets finish one each 2 s: 6+8=14.'],'14 s','Do not multiply five packets by three links when pipeline overlap is possible.',
[['What is the cost of one 3000-bit message on two 1000 bit/s store-and-forward links?','6 seconds without splitting.'],['Does a virtual circuit always reserve bandwidth?','No; it establishes forwarding state, and bandwidth reservation is separate.']]);
add('switching/performance-metrics','Network delays, throughput and bandwidth-delay product','Separate serialization, propagation, processing and queueing and evaluate bottlenecks.',
['Bandwidth is a link’s maximum bit rate, not the speed at which electrical or optical signals travel. Serialization is the time to put bits onto a wire; propagation is the travel of each bit along the medium. A 1-bit packet still takes propagation time. Processing and queueing add variable delays depending on network load.',
'End-to-end delay sums processing, queueing, transmission and propagation at relevant hops. Long-run throughput cannot exceed the slowest link, and may be smaller because of headers, shared traffic or sender/receiver limits. Goodput measures useful application bits delivered per time.',
'Bandwidth-delay product gives bits that could be in flight during a propagation interval. A sender awaiting acknowledgments must consider round-trip delay. A window of W bytes permits at most W/RTT bytes per second when that window is the limiting factor.'],
['Use a 1500-byte packet, convert to 12,000 bits.','At 6 Mb/s transmission takes 2 ms; a 600 km link at 2×10⁸ m/s propagates in 3 ms.','With processing 0.5 ms and queue 1 ms, total is 6.5 ms.'],
barsPlaceholder(),
['Component','Calculation','ms'],[['Transmission','12000 / 6000000','2'],['Propagation','600000 / 2e8','3'],['Processing','given','0.5'],['Queue','given','1']],
[F('d_trans = L/R; d_prop = distance/speed','L bits, R bit/s, distance and propagation speed in consistent units.'),F('BDP = R × delay','Bits in flight over the chosen delay (one-way or RTT as specified).')],
'With no losses the bottleneck rate sets a throughput upper bound; queueing is not fixed by distance. Decimal Mb/s means 10⁶ bit/s.',
'A 10 Mb/s path has RTT 40 ms and an outstanding window of 25,000 bytes. Maximum window-limited goodput ignoring other overhead, in Mb/s?',['Convert window to 200,000 bits.','Divide by 0.04 s = 5,000,000 bit/s.','Link bound 10 Mb/s is greater, giving 5 Mb/s.'],'5','Use RTT, not one-way delay; convert bytes to bits.',
[['Transmission delay of 1000 bits at 2 Mb/s?','0.5 ms.'],['BDP for 20 Mb/s over 10 ms?','200,000 bits.']]);
function barsPlaceholder(){return {kind:'bars',caption:'Delay components in milliseconds',labels:['Tx','Prop','Process','Queue'],values:[2,3,.5,1]};}
add('errors/data-link-layer-error-detection','Parity, checksums and cyclic redundancy check','Compute a CRC remainder and understand what error detection guarantees.',
['A receiver must distinguish a corrupted bit pattern from a valid one. Parity appends a bit so the count of ones is even or odd; an odd number of flipped bits is detected, but two flips may cancel. An Internet checksum instead adds fixed-width words with end-around carry and complements the sum; it is not the same operation as polynomial CRC.',
'CRC treats bits as coefficients of a polynomial over GF(2). XOR is subtraction with no borrow. A generator of degree r needs r zero bits appended to the message; divide the resulting bit sequence by the generator using XOR and replace the appended zeros with the r-bit remainder. The transmitted polynomial is divisible by the generator.',
'The receiver divides the received codeword again. A nonzero remainder proves corruption, but zero does not prove perfect transmission: an error pattern divisible by the generator can escape detection. Useful generators with constant term 1 detect every burst of length at most r.'],
['Message 1101 and generator 1011 (degree 3).','Append 000: 1101000. XOR 1011000 → 0110000.','XOR 0101100 → 0011100; XOR 0010110 → 0001010; XOR 0001011 → 0000001.','Remainder 001; transmit 1101001. Valid codeword divides exactly.'],
flow('CRC sender and receiver','Message 1101 + 000','XOR long division by 1011','Remainder 001','Send 1101001','Receiver divides again'),
['Step','Bits'],[['Initial','1101000'],['XOR 1','0110000'],['XOR 2','0011100'],['XOR 3','0001010'],['XOR 4','0000001']],
[F('Codeword = M(x)xʳ + remainder','Polynomial addition and subtraction are both XOR.'),F('r = generator bit length − 1','CRC overhead is r bits.')],
'Error detection is not correction. CRC checks a polynomial relation; parity and checksum have different undetected patterns.',
'For message 101 and generator 111, calculate the CRC bits.',['Append two zeros → 10100.','XOR 11100 gives 01000; XOR 01110 gives 00110.','XOR 00111 gives 00001; remainder is 01.'],'01','Do not perform ordinary integer division. Preserve leading zeros.',
[['Can even parity detect every two-bit error?','No.'],['Generator 10011 has what degree?','4; append four zeros.']]);
add('mac/medium-access-control','Medium access: ALOHA, CSMA and collision handling','Compare access methods and derive the collision-detection frame constraint.',
['Devices sharing a broadcast medium must arbitrate access. Pure ALOHA transmits immediately and retries after collisions; slotted ALOHA allows sends only at slot boundaries, halving the vulnerable interval under ideal assumptions. With Poisson generated attempts G per frame time, a transmission succeeds only if no other attempt overlaps.',
'Carrier sense reduces collisions by listening before transmitting, but finite propagation means two senders can both sense idle. CSMA/CD monitors the medium during transmission and backs off after a detected collision; for shared half-duplex Ethernet the sender must still be transmitting when a far-end collision returns. Modern switched full-duplex Ethernet does not use collision detection.',
'Wireless CSMA/CA tries to avoid rather than detect collisions (e.g. random backoff, acknowledgments and optional RTS/CTS). Hidden terminals may not hear each other even though both interfere at the receiver. Controlled access such as polling or tokens is another approach.'],
['Maximum one-way propagation is 20 μs.','A far-end collision can reach the original sender near 40 μs after its start.','At 10 Mb/s, sending for 40 μs takes 400 bits.','A frame must be at least that long in the simplified collision-detection model.'],
flow('Collision round trip in a shared medium','A begins sending','B starts just before A arrives','Collision near B','Collision returns to A after nearly 2τ'),
['Parameter','Value'],[['τ','20 μs'],['2τ','40 μs'],['R','10 Mb/s'],['L_min','400 bits']],
[F('Pure ALOHA S = G e^(−2G)','Ideal maximum 1/(2e) ≈ 0.184.'),F('Slotted ALOHA S = G e^(−G)','Ideal maximum 1/e ≈ 0.368.'),F('L/R ≥ 2τ','Simplified CSMA/CD collision-detection length constraint.')],
'These ALOHA throughput formulas assume independent Poisson attempts and equal frames. Ethernet standards additionally specify minimum frame size and physical timing.',
'At 100 Mb/s, one-way propagation is 5 μs. Minimum theoretical frame length for collision detection in bytes?',['Round trip is 10 μs.','100×10⁶ × 10×10⁻⁶ = 1000 bits.','Divide by 8 = 125 bytes.'],'125','This asks the theoretical timing bound, not the standard Ethernet frame specification.',
[['Which ideal ALOHA scheme has twice the maximum throughput?','Slotted ALOHA.'],['Why might carrier sense fail to prevent a collision?','Propagation delay or hidden terminals.']]);
add('mac/ethernet-and-bridging','Ethernet, MAC learning and transparent bridges','Trace a switch learning addresses and forwarding frames.',
['An Ethernet frame has destination and source MAC addresses, length/type information, payload and frame check sequence. A receiver verifies the FCS. Broadcast uses all-ones destination; unknown unicast may be flooded by a bridge. Layer-2 switching is neither IP routing nor a guarantee of end-to-end delivery.',
'A learning bridge associates the incoming source MAC address with its ingress port. It uses the destination MAC to decide: known different port → forward there; known same port → filter; unknown or broadcast → flood eligible ports except ingress. Entries age out or change when devices move.',
'Switches isolate collision domains per port. Broadcast domains remain shared unless segmented, for example by VLANs. Physical bridge loops can create frame storms and unstable learning because Ethernet frames do not have an IP-style TTL. Spanning tree disables selected links to preserve loop-free connectivity.'],
['Start with an empty switch table and hosts A,B,C on ports 1,2,3.','A sends to B: learn A→1; B unknown so flood ports 2 and 3.','B replies to A: learn B→2; send only port 1.','C sends to B: learn C→3; send only port 2.'],
graph('Three hosts attached to one learning switch',[['a','A / 1',45,35],['b','B / 2',275,35],['s','Switch',160,95],['c','C / 3',160,170]],[['a','s'],['b','s'],['s','c']]),
['Frame','Learn','Forward'],[['A→B','A:1','2,3'],['B→A','B:2','1'],['C→B','C:3','2']],
[F('Known same ingress port ⇒ filter','Never send a copy back through the port from which the frame arrived.')],
'An Ethernet switch learns source MAC addresses, not IP addresses or destination addresses from a frame. VLANs alter broadcast-domain boundaries.',
'An empty 4-port bridge receives A→B on port 1, C→A on port 3, and B→C on port 2. How many egress copies are sent in total?',['First frame is unknown unicast: 3 copies.','Second learns C on port 3, A is known: 1 copy.','Third learns B; C known on port 3: 1 copy, total 5.'],'5','Do not count the ingress port.',
[['What does a bridge learn from a new source?','Source MAC to ingress port mapping.'],['Does a switch decrement IP TTL in normal L2 mode?','No.']]);
add('routing/distance-vector-routing','Distance-vector routing and Bellman–Ford updates','Update distances from neighbor advertisements and identify count-to-infinity.',
['Each router needs a cost to destinations and a next hop. Distance-vector routing exchanges estimates with neighbors rather than collecting every link in the network. A router combines its local link cost to a neighbor with the neighbor’s advertised distance. The minimum gives a newly estimated path.',
'For destination d, set D_d(d)=0 and initialize unreachable destinations to infinity. Repeated neighbor updates converge under stable nonnegative costs and normal connectivity assumptions. The next hop is the neighbor achieving the minimum. A changed or failed link can invalidate a formerly optimal path.',
'After a failure, two routers may incorrectly believe the other still has a route; costs increase repeatedly (count-to-infinity). Split horizon avoids advertising a route back along its learned interface, and poisoned reverse advertises infinity there; these mitigate simple two-node loops, not every multi-node loop.'],
['Links A–B=2, B–C=3, A–C=9.','Initially A knows C directly at cost 9.','B advertises its known cost to C, 3.','A compares 9 with 2+3=5 and chooses B.'],
graph('Distance vector chooses lower cumulative link cost',[['a','A',45,50],['b','B',160,160],['c','C',275,50]],[['a','b','2'],['b','c','3'],['a','c','9']]),
['Candidate','Calculation','Cost'],[['Direct','A→C','9'],['Via B','2+3','5'],['New next hop','B','5']],
[F('D_x(d)=min_v { c(x,v)+D_v(d) }','Minimize over immediate neighbors v.')],
'Distance vector distributes distance estimates; it need not maintain a global topology. Convergence time after failure depends on protocol and topology.',
'X has neighbors Y and Z at costs 4 and 7. They advertise destination cost 6 and 1 respectively. What distance and next hop does X choose?',['Via Y: 4+6=10.','Via Z: 7+1=8.','Minimum is 8, next hop Z.'],'8 via Z','Do not compare advertised distances alone.',
[['What is the distance from a router to itself?','0.'],['Can poisoned reverse eliminate every possible routing loop?','No.']]);
add('routing/link-state-routing','Link-state routing and shortest-path tree','Construct shortest paths from a link-state database and compare with distance-vector routing.',
['Link-state routers discover neighbors, measure link costs, and flood information about their own links. Sequence numbers and aging allow receivers to distinguish fresh advertisements. Each router constructs a topology database and independently runs a shortest-path algorithm from itself.',
'Dijkstra maintains tentative distance estimates and a set of settled vertices. Choose the unsettled vertex with smallest tentative distance, then relax outgoing edges. With nonnegative weights, once settled the distance cannot improve because any alternative through an unsettled vertex is at least as costly.'],
['Graph A–B=2, A–C=6, B–C=1, B–D=7, C–D=2.','Start A=0 and relax: B=2,C=6.','Settle B, update C=3 and D=9.','Settle C, update D=5; then settle D.'],
graph('Nonnegative paths from A',[['a','A',30,95],['b','B',130,35],['c','C',130,155],['d','D',285,95]],[['a','b','2'],['a','c','6'],['b','c','1'],['b','d','7'],['c','d','2']]),
['Settled','B','C','D'],[['A','2','6','∞'],['B','2','3','9'],['C','2','3','5'],['D','2','3','5']],
[F('d[v] = min(d[v], d[u]+w(u,v))','Relax an edge after selecting the closest unsettled node.')],
'Dijkstra with array selection is O(V²), or commonly O((V+E)log V) with a binary heap. Link state distributes topology, distance vector distributes estimates.',
'A–B=3, A–C=8, B–C=2, C–D=4, B–D=9. Find shortest A to D.',['Settle B at 3; C improves to 5 and D to 12.','Settle C at 5; D becomes 9.','Settle D at 9; path A–B–C–D.'],'9','Shortest path is not necessarily the path with fewest edges.',
[['Can Dijkstra accept negative edge weights in general?','No; the settling proof fails.'],['What is flooded in link state?','Link-state advertisements.']]);
add('ipv4/ipv4-and-fragmentation','IPv4 headers, MTU and fragmentation','Compute fragment sizes, offsets and flags using the IPv4 header overhead.',
['IPv4 carries datagrams between networks. The header includes version, IHL, total length, identification, flags and fragment offset, TTL, protocol, checksum and addresses. IHL counts 32-bit words; a no-options header is 20 bytes. Total Length includes header and payload. TTL prevents indefinite forwarding, and the header checksum is updated when relevant header values change.',
'If a datagram exceeds a link MTU and fragmentation is permitted, a router/source can split payload into smaller packets, each with a header. All pieces use the same identification for reassembly. Except the final fragment, payload length is a multiple of eight bytes because offsets count 8-byte units.',
'The DF flag prohibits fragmentation; the MF flag marks more fragments. Only destination reassembles the original IPv4 datagram. A fragment offset is relative to original payload, not the header or preceding fragment.'],
['Original IPv4 length 4020 B (20 header + 4000 data), MTU 1500 B.','Maximum nonfinal data = floor((1500−20)/8)×8 = 1480.','Split 1480,1480,1040 payload bytes; total lengths 1500,1500,1060.','Offsets = 0,185,370; MF=1,1,0.'],
flow('Original 4000-byte payload divided into IPv4 fragments','Data 4000 B','Fragment 1: 1480 B','Fragment 2: 1480 B','Fragment 3: 1040 B'),
['Fragment','Data','Offset','MF'],[['1','1480','0','1'],['2','1480','185','1'],['3','1040','370','0']],
[F('D_max = 8⌊(MTU−H)/8⌋','Maximum data size for nonfinal fragments with H-byte header.'),F('Offset = previous original payload bytes / 8','Offset in 8-byte units.')],
'IPv4 total length includes header; MTU is a link maximum. IPv6 router fragmentation differs and is outside this calculation.',
'An IPv4 packet of total length 2020, header 20, traverses MTU 620. What is offset of last fragment?',['Maximum data = 8×floor(600/8)=600.','Data 2000 = 600+600+600+200.','Last offset = 1800/8 = 225.'],'225','Do not use 620/8; headers are excluded.',
[['What is MF of final fragment?','0.'],['IHL=6 means header length?','24 bytes.']]);
add('ipv4/cidr-addressing','CIDR, subnet boundaries and longest-prefix matching','Calculate networks, ranges and routes without classful assumptions.',
['An IPv4 address is 32 bits. CIDR /p defines p high-order network bits and 32−p remaining bits. A netmask has p ones followed by zeros; bitwise AND with an address yields the network base. Blocks are aligned to their power-of-two size, so a numeric range alone does not imply a single CIDR prefix.',
'For ordinary multiaccess subnets the first and last addresses commonly denote network and directed broadcast; usable hosts = 2^(32−p)−2. Special /31 point-to-point and /32 host routes do not follow this subtraction. CIDR also permits aggregation of aligned adjacent same-sized blocks.',
'When several route prefixes match the destination, routers choose the longest matching prefix (most specific), not necessarily the first entry or cheapest among different prefix lengths. A default route /0 matches all addresses as a fallback.'],
['Find subnet of 192.168.7.142/26.','Host bits = 6; block size 64; last-octet boundaries 0,64,128,192.','142 falls in 128–191, so network .128, broadcast .191.','Ordinary usable range .129–.190 (62 hosts).'],
flow('A /26 splits a /24 into four aligned ranges','0–63','64–127','128–191 ← .142','192–255'),
['Value','Result'],[['Mask','255.255.255.192'],['Network','192.168.7.128'],['Broadcast','192.168.7.191'],['Hosts','62']],
[F('Block size = 2^(32−p)','Address count, not always usable hosts.'),F('Network = IP AND mask','Bitwise AND preserves prefix bits.')],
'Longest-prefix matching is based on prefix length. Equal-length matches may use protocol metrics. /31 and /32 are special cases.',
'Router table: 10.0.0.0/8→A, 10.2.0.0/16→B, 10.2.4.0/24→C, default→D. Destination 10.2.4.99: which interface?',['Matches /8, /16 and /24.','/24 fixes more high bits than others.','Choose C.'],'C','Do not take the first matching entry.',
[['Ordinary /27 address count?','32 addresses, generally 30 usable hosts.'],['Can 192.168.1.64/26 and .128/26 aggregate into one /25?','No; they do not share an aligned /25.']],'MCQ-style','CIDR: RFC 4632.');
add('ipv4/nat','Network address translation and port mapping','Trace outbound and inbound address/port translation including state.',
['Private addresses are designed for internal networks and are not globally routable. A NAT device rewrites packet addressing at a boundary. Basic NAT maps addresses; network address and port translation (NAPT/PAT) additionally maps transport ports so several internal flows share one external address.',
'A translation table records a mapping such as internal source address and port to public address and port, with protocol and possibly remote endpoint. Outbound packets are rewritten; return packets use the table to find the internal destination. Header checksums affected by rewriting must be adjusted.',
'NAT conserves address use but modifies end-to-end transparency. New inbound connections typically need an explicit mapping or traversal mechanism. A NAT device is not inherently a firewall or encryption system, though products may combine functions.'],
['A 10.0.0.2:5000 sends TCP to server. Translate to 203.0.113.8:40001.','B 10.0.0.3:5000 to same server maps to 203.0.113.8:40002.','Reply addressed to :40001 matches A; rewrite destination back to A:5000.','Reply to :40002 goes to B, even though their local ports were identical.'],
graph('Two private hosts use one public address with distinct ports',[['a','A:5000',45,35],['b','B:5000',45,165],['n','NAT',155,100],['s','Server',285,100]],[['a','n','40001'],['b','n','40002'],['n','s','public IP']]),
['Inside source','Public endpoint'],[['10.0.0.2:5000','203.0.113.8:40001'],['10.0.0.3:5000','203.0.113.8:40002']],
[F('Mapping key includes protocol and endpoint(s)','Exact tuple depends on the NAT implementation.')],
'NAPT can multiplex flows but ports and table capacity are finite. NAT alone does not encrypt or authenticate traffic.',
'A NAT has mappings internal A:2200→public:6100 and B:2200→public:6101, same TCP server. Incoming response to 6101 goes where?',['Identify TCP mapping by public port.','6101 maps to B:2200.','Restore internal destination B:2200.'],'B:2200','The matching internal port alone cannot distinguish A and B.',
[['Can two active flows share one public IP?','Yes with distinguishable translation mappings.'],['Is NAT encryption?','No.']],'MCQ-style');
add('tcp/tcp-flow-control','TCP sequence numbers, ACKs and flow control','Trace a TCP byte stream and distinguish advertised receiver window from congestion window.',
['TCP connects endpoints and delivers an ordered byte stream, not a sequence of preserved application messages. Sequence numbers count bytes. An ACK number normally identifies the next byte expected, cumulatively acknowledging contiguous earlier bytes. SYN and FIN consume one sequence number each; bare ACKs do not consume data sequence space.',
'A receiver advertises its available buffer as rwnd. Sender tracks acknowledged and outstanding bytes; a sliding window limits how much may remain unacknowledged. Congestion control independently limits flight size using cwnd; the permitted upper bound is min(rwnd,cwnd). A zero advertised receive window pauses normal data transmission, with window probing mechanisms to recover.',
'Retransmission repairs loss; ACKs can be cumulative even if out-of-order segments are buffered. Acknowledgment does not mean the receiving application has consumed the bytes. Flow control avoids receiver overflow and is distinct from congestion control protecting the network.'],
['First byte sequence 1000; send 500 bytes 1000–1499.','Receiver sends ACK 1500 after contiguous delivery.','Next send 500 bytes 1500–1999; ACK 2000.','If rwnd=2000 and cwnd=1500, at most 1500 bytes of new/outstanding data within both constraints.'],
flow('TCP byte sequence and cumulative ACK','Sender bytes 1000–1499','Receiver ACK 1500','Sender bytes 1500–1999','Receiver ACK 2000'),
['Event','Sequence/ACK','Meaning'],[['Send','1000','500 bytes'],['ACK','1500','next expected'],['Send','1500','500 bytes'],['ACK','2000','next expected']],
[F('Flight limit ≈ min(rwnd,cwnd)','Effective send allowance further subtracts unacknowledged flight size.'),F('ACK = starting sequence + contiguous bytes','Modulo TCP sequence space; include SYN/FIN where applicable.')],
'TCP uses cumulative ACKs and windows, not per-packet delivery semantics. Flow control and congestion control are distinct.',
'Sender has rwnd=8000, cwnd=5000 bytes and 3500 outstanding. Ignoring other limits, how many more bytes may be sent?',['Window min is 5000.','3500 bytes already in flight.','5000−3500=1500.'],'1500','Do not add cwnd and rwnd.',
[['Sequence 40 sends 15 bytes; ACK?','55 for contiguous reception.'],['Which window protects receiver buffer?','rwnd.']],'NAT-style','TCP RFC 9293.');
add('tcp/tcp-congestion-control','TCP congestion control: slow start, avoidance and loss','Compute idealized cwnd evolution and distinguish classical Reno behavior from modern variants.',
['Too many simultaneous packets can overload bottleneck queues. TCP uses a congestion window cwnd to limit outstanding data based on available network capacity. Slow start increases cwnd rapidly as ACKs arrive: in a simplified one-ACK-per-segment model it approximately doubles each RTT until a threshold or loss.',
'In congestion avoidance the simplified Reno model grows around one MSS per RTT (additive increase), while congestion signals reduce the sending rate (multiplicative decrease). With three duplicate ACKs Reno fast retransmit resends the likely missing segment and enters fast recovery; with timeout it reduces cwnd to a loss window and restarts slow start. Exact byte behavior depends on ACK policy and version.',
'Exam problems usually specify idealized integer segment windows and loss events. State the convention before calculating: here threshold is 8 MSS, initial window 1 MSS, growth doubles until it reaches 8, then +1 each RTT. Modern implementations may use other congestion control algorithms; do not assume all TCP behaves like textbook Reno.'],
['Start cwnd=1 MSS at RTT 0.','Slow start gives 2,4,8 at RTTs 1,2,3.','At threshold, congestion avoidance gives 9 and 10 at RTTs 4,5.','If timeout at 10 and simplified threshold=floor(10/2)=5, cwnd resets to 1.'],
{kind:'bars',caption:'Idealized growth, cwnd in MSS at RTT boundary',labels:['0','1','2','3','4','5'],values:[1,2,4,8,9,10]},
['RTT','cwnd MSS','Phase'],[['0','1','slow start'],['1','2','slow start'],['2','4','slow start'],['3','8','threshold'],['4','9','avoidance'],['5','10','avoidance']],
[F('Slow start: cwnd ≈ 2 × cwnd per RTT','Idealized full-window ACK model.'),F('Avoidance: cwnd ≈ cwnd + 1 MSS per RTT','Classical teaching model, absent losses.'),F('ssthresh ≈ flight size/2 (at least 2 MSS)','RFC congestion response uses flight size; exam often equates it to cwnd.')],
'Loss handling is specified by the algorithm; timeout and duplicate-ACK events need different treatment. This lesson uses simplified Reno-style reasoning, not a universal modern TCP prediction.',
'Initially cwnd=1 MSS, ssthresh=16 MSS, no loss, idealized doubling then +1. At end of six RTTs cwnd?',['After four RTTs: 1→2→4→8→16.','RTT 5 is avoidance: 17.','RTT 6: 18.'],'18','Once threshold reached, stop doubling.',
[['Does cwnd protect the receiver buffer?','No, it regulates network load.'],['What mechanism handles likely packet loss after three duplicate ACKs in classical Reno?','Fast retransmit.']],'NAT-style','RFC 5681; RFC 9293.');
add('tcp/socket-api','Sockets, endpoints and client/server connection lifecycle','Understand socket calls, TCP connection identity and the stream abstraction.',
['A socket is an OS abstraction for communication. The application uses operations such as socket, bind, listen, accept, connect, send/recv and close. TCP connection identity is determined by local and remote IP addresses and ports (within the protocol). A listening socket is not itself a separate connected byte stream for each client.',
'A server creates a socket, binds an address/port, listens for connections and accepts them. Accept returns a new connected socket, leaving the listening socket available for further clients. A client creates a socket and connects to the server endpoint; the OS commonly chooses an ephemeral local port.',
'TCP send and recv need not transfer exactly the requested byte count; applications loop or use framing to reconstruct messages. UDP uses datagram semantics and does not require TCP-style listen/accept. A successful send does not guarantee the remote application has processed data.'],
['Server binds 192.0.2.10:8080 and listens.','Client A connects from :51000; accept returns connected socket A.','Client B connects from :51001; accept returns connected socket B.','Both connections share server port but differ in remote endpoint; listening socket stays separate.'],
flow('TCP server and one client','Server socket → bind → listen','Client connect','Server accept → connected socket','Send/recv bytes','Close connected socket'),
['Socket','Local','Remote'],[['Listener','server:8080','none'],['Connection A','server:8080','A:51000'],['Connection B','server:8080','B:51001']],
[F('TCP connection = (src IP, src port, dst IP, dst port)','Transport protocol distinguishes TCP from UDP.')],
'The socket API interface is platform-dependent in details. This is a conceptual POSIX-style lifecycle; browser Coding Studio does not expose raw network sockets.',
'A server listens on one TCP port and accepts 3 concurrent clients with distinct endpoints. How many connected sockets does it hold in addition to the listener?',['Each successful accept creates one connected endpoint.','The listener remains open.','There are three connected sockets besides it.'],'3','Do not count the listening socket as a connected client.',
[['Which operation places a server socket in passive mode?','listen.'],['Does one TCP recv always correspond to one send?','No; TCP is a byte stream.']]);
add('dns-http/dns','DNS names, delegation, resolvers and caching','Trace recursive and iterative resolution, record types and TTL.',
['DNS provides a distributed namespace. A name is made of labels read hierarchically from the root toward top-level domain and delegated zone. A resolver asks for a record type: A for IPv4, AAAA for IPv6, MX for mail exchange, CNAME for alias and NS for authoritative name server. Names and IP addresses are not one-to-one.',
'A stub resolver typically requests recursive service from a local resolver. With a cold cache, the resolver asks root for a referral to the relevant TLD, asks a TLD server for the domain’s authoritative nameservers, then asks an authority for the requested record. Iterative replies may be referrals rather than final answers. Glue address records can avoid circular delegation dependencies.',
'Caching records until their TTL saves repeated queries. DNS commonly uses UDP port 53 and can also use TCP (e.g. large replies, truncation fallback or zone transfer); encrypted transports exist. DNS resolution is distinct from opening the TCP/HTTP connection.'],
['Client requests A for www.example.test from resolver.','Resolver obtains root referral, then TLD referral.','Authority gives A=192.0.2.25 with TTL 300s.','Resolver caches record and replies; within TTL, repeat query may be answered locally.'],
flow('Cold DNS lookup (conceptual hierarchy)','Stub → recursive resolver','Root → referral','TLD → referral','Authority → answer','Resolver cache → stub'),
['Query','Response'],[['Root','TLD nameserver'],['TLD','Authoritative server'],['Authority','A record'],['Repeat within TTL','Cached answer']],
[F('TTL = lifetime in seconds','Cache can reuse data until expiry; count queries according to assumptions.')],
'Recursive requests ask the server to resolve on behalf of client; iterative replies may refer elsewhere. DNS may have multiple addresses for a name.',
'With an empty resolver cache, assume sequential root, TLD and authoritative lookups take 10, 20 and 30 ms; client-to-resolver round-trip 4 ms. Total lookup time?',['Network lookups add 10+20+30=60 ms.','Stub exchange adds 4 ms.','Total 64 ms.'],'64 ms','Do not include HTTP connection setup in DNS time.',
[['Which record gives an IPv6 address?','AAAA.'],['Does DNS use only UDP?','No; TCP is also used.']],'NAT-style','DNS RFC 1034 and 1035.');
add('dns-http/http','HTTP requests, persistent connections and web timing','Separate DNS, TCP setup, request/response latency and object transmission.',
['HTTP defines application-layer request and response semantics. A request has method, target and headers, and sometimes a body. GET retrieves a representation; HEAD requests headers without representation content; POST asks a resource to process submitted data. Responses carry status codes such as 200, 404 and 500. HTTP is stateless at protocol semantics level; cookies and other application mechanisms maintain state.',
'HTTP/1.0 commonly used nonpersistent connections, while HTTP/1.1 supports persistent connections by default, allowing multiple requests on a connection. In a simplified sequential HTTP/1 model, a new TCP connection takes one RTT, and a request until first response byte takes another RTT. Persistent reuse saves repeated setup. Pipelining and modern HTTP/2/3 multiplexing alter timing; the question must specify the model.',
'HTTPS protects HTTP messages using TLS (HTTP/3 uses QUIC). DNS resolution and security handshake have distinct latency. For transfer calculations, add serialization time for object data if stated, and clarify whether requests run sequentially or in parallel.'],
['Assume three objects, one base HTML plus two images; no DNS/TLS/transfer time.','Nonpersistent sequential: each costs 1 RTT TCP + 1 RTT HTTP = 2 RTT; total 6 RTT.','Persistent sequential: one TCP setup plus three request RTTs = 4 RTT.','Do not count image requests until base HTML supplies their locations.'],
flow('Sequential HTTP/1.1 persistent connection','TCP setup: RTT 1','HTML request/reply: RTT 2','Image 1: RTT 3','Image 2: RTT 4'),
['Model','TCP RTT','HTTP RTT','Total'],[['Nonpersistent','3','3','6'],['Persistent','1','3','4']],
[F('Sequential nonpersistent: 2m RTT','m objects, one fresh TCP setup each, no TLS or data transfer delay.'),F('Sequential persistent: (m+1) RTT','One connection for all m objects, no pipelining.')],
'This is a textbook HTTP/1 timing model. Do not apply it to all HTTP versions or parallel requests. Include DNS/TLS/object delays only as specified.',
'Four objects are fetched sequentially over one persistent TCP connection, RTT 40 ms, ignoring all other delays. Time?',['One TCP handshake RTT.','Four request/response RTTs.','5×40=200 ms.'],'200 ms','Do not count four handshakes.',
[['What does HTTP status 404 represent?','Requested resource not found.'],['Does HTTP persistence mean the app keeps user login state automatically?','No. Connection reuse and session state are different.']],'NAT-style','HTTP semantics RFC 9110.');
window.csNetworkLessons=entries;

const networkAdvanced = {
  "cs-cn/layering/layering-and-protocol-stacks": [
    [
      "Advanced — 7200 app bytes split into six 1200-byte TCP payloads; TCP/IP headers 20 each and Ethernet overhead 18 per frame; 3 Ethernet links traversed per segment, no retransmission or fragmentation. Count all frame bytes transmitted over all links.",
      "22644 bytes. Each frame carries 1258 bytes (1200+20+20+18); 6 frames per link, 3 links gives 1258×6×3. Each hop re-encapsulates the packet; count each physical transmission separately."
    ],
    [
      "Advanced — A 1500-byte IPv4 MTU, TCP header 32 bytes, IPv4 header 24 bytes, application sends 3000 bytes with full first two segments and Ethernet overhead 18 per frame. Find total application segments and frame bytes across one link.",
      "3 segments, 3222 frame bytes. Maximum TCP data=1500−24−32=1444; payloads 1444,1444,112. Add 74 bytes of overhead for each segment (32+24+18). Total=3000+3×74."
    ]
  ],
  "cs-cn/switching/circuit-packet-and-virtual-circuit-switching": [
    [
      "Advanced — Three store-and-forward links, 2 Mb/s each, propagation 5 ms per link; 6000 bytes sent in 3 equal packets with no headers, processing or queueing. Find last-bit arrival from first send.",
      "55 ms. Each packet serialization is 2000×8/2,000,000=8 ms. Three links and three packets take (3+3−1)×8=40 ms under ideal pipeline; add 3×5=15 ms propagation. Last bit arrives at 55 ms."
    ],
    [
      "Advanced — Message 12000 bits. Two links 1 Mb/s each, propagation 4 ms each. Circuit setup 10 ms, immediate bit forwarding. Packet approach splits into three 4000-bit packets, no headers or queues, store-and-forward. Compare completion times.",
      "30 ms circuit, 24 ms packet. Circuit=10+12+2×4; packet serialization 4 ms, ideal pipeline 4×(3+2−1)=16 ms, plus 8 ms propagation. Circuit setup can dominate small transfers; no other overhead assumed."
    ]
  ],
  "cs-cn/switching/performance-metrics": [
    [
      "Advanced — Two store-and-forward links: 6 Mb/s,3 Mb/s, lengths 600 km and 400 km, propagation speed 2×10^8 m/s. Packet 1500 B, queue delays 1 and 2 ms. No processing. Find single packet delay.",
      "14 ms. Serializations are 12000/6e6=2 ms and 12000/3e6=4 ms. Propagations 3 and 2 ms; queueing 3 ms. Total=2+4+3+2+3=14 ms."
    ],
    [
      "Advanced — An 8 Mb/s link has roundtrip propagation 40 ms, frame payload 1000 B, total frame 1100 B. Stop-and-wait with negligible ACK serialization. Find goodput and minimum ideal sliding-window frames to fill link.",
      "194647 b/s (approximately) and 38 frames. Frame serialization=8800/8e6=1.1 ms. Stop-wait period=41.1 ms, useful 8000 bits per period. Need ceil(41.1/1.1)=38 outstanding frames for full utilization under this model."
    ]
  ],
  "cs-cn/errors/data-link-layer-error-detection": [
    [
      "Advanced — CRC generator 1011 and message 1101. Append three zero bits, divide over GF(2), transmit codeword; will flipping bit at rightmost position be detected?",
      "1101001. Polynomial division of 1101000 by 1011 gives remainder 001. A rightmost bit flip adds error polynomial 1; nonzero remainder means detection because a degree-3 generator cannot divide 1."
    ],
    [
      "Advanced — A block code has minimum Hamming distance 5. What can it guarantee for detection alone and correction alone? If decoder corrects up to 2 errors, is every 3-bit error detected as uncorrectable?",
      "Detection up to 4, correction up to 2. Balls of radius 2 around valid words do not overlap. But a 3-bit error from one codeword can move within distance 2 of another codeword at distance 5, causing miscorrection; not guaranteed detected as uncorrectable."
    ]
  ],
  "cs-cn/mac/medium-access-control": [
    [
      "Advanced — Half-duplex shared CSMA/CD network operates 100 Mb/s, maximum one-way propagation 4 µs; no repeater delay. Find theoretical collision-detection minimum frame bits and bytes, and whether 64 B suffices.",
      "800 bits / 100 bytes. Transmission duration must span roundtrip propagation 8 µs, hence 100e6×8e−6=800 bits. 64 B=512 bits, shorter than 800; under these assumptions it cannot guarantee detecting far-end collisions."
    ],
    [
      "Advanced — Slotted ALOHA with Poisson attempts G=1.5 frames/slot, slot duration 2 ms, payload 400 bits. Compute successful payload goodput; compare with pure ALOHA at same offered load and frame duration.",
      "66939 b/s slotted, 14936 b/s pure (approx). Slotted S=G exp(−G)=0.334695 successes/slot; multiply 400/.002. Pure S=G exp(−2G)=0.074681; use same 200000 b/s factor. Compare model throughput, not nominal link rate."
    ]
  ],
  "cs-cn/mac/ethernet-and-bridging": [
    [
      "Advanced — Switch ports 1,2,3 connect A,B,C. Initially empty learning table, no VLANs. A→B then C→A then B→C. Identify outgoing ports and learned table after each frame.",
      "A→B floods ports 2,3, learn A:1; C→A forwards only port 1, learn C:3; B→C forwards only port 3, learn B:2. Final table A1,B2,C3. Switch learns source, then looks up destination; broadcast never sent back to ingress."
    ],
    [
      "Advanced — A frame enters port 2 from X, destination Y. Table X→1, Y→2, Z→3. What changes and where forwarded? Then a broadcast from X arrives on port 2.",
      "First update X→2 (MAC move), then filter because Y is on ingress port 2. Broadcast from X refreshes X→2 and floods ports 1,3. A source MAC change does not require flooding a known unicast destination."
    ]
  ],
  "cs-cn/routing/distance-vector-routing": [
    [
      "Advanced — Node A neighbors B (cost 2), C (cost 5); B advertises destination D cost 8, C advertises 3. What route does A choose? C link rises to 9 and neighbors' advertised costs temporarily remain unchanged; recompute.",
      "8 via C initially: min(2+8,5+3)=8. After increase, B path 10 and C path 12, thus A chooses B at cost 10 using the stated advertisements. Recompute neighbor plus local cost, not the advertised distance alone."
    ],
    [
      "Advanced — Line topology A−B−D with unit costs, original distances to D: A=2,B=1. Link B−D fails; B still hears A advertise 2. With naive synchronous updates and no split horizon/infinity cap, give B's next distance then A's next, then B's.",
      "B=3, A=4, B=5. B erroneously routes via A using stale 2; A subsequently uses B's advertised 3; B then uses A's 4. This is count-to-infinity; poisoned reverse can break the two-node feedback loop, not every possible routing loop."
    ]
  ],
  "cs-cn/routing/link-state-routing": [
    [
      "Advanced — Undirected links A−B=4,A−C=1,C−B=2,B−D=1,C−D=7. Run Dijkstra from A, list extraction order and shortest distance to D.",
      "4 via A−C−B−D. Start A(0), C(1) improves B to 3 and D to 8, B(3) improves D to 4, then D(4). Extraction order A,C,B,D. Settle smallest tentative distance, not node visited first."
    ],
    [
      "Advanced — In the preceding graph now B−D cost becomes 10. Recompute shortest path to D and explain why unchanged A−B still does not mean the previous route is optimal.",
      "8 via A−C−D (1+7). Via A−C−B−D costs 1+2+10=13, via A−B−D costs 14. Link-state recomputation uses the changed cost even for routes where first hop previously differed."
    ]
  ],
  "cs-cn/ipv4/ipv4-and-fragmentation": [
    [
      "Advanced — IPv4 datagram total length 3600 B, header 20 B, MTU 1000 B, no DF. Give data sizes, offsets and MF bits for all fragments.",
      "976,976,976,652 bytes data; offsets 0,122,244,366; MF 1,1,1,0. Payload=3580. Max nonfinal data=floor((1000−20)/8)×8=976; 3×976=2928, last=652. Offset is cumulative prior data divided by 8."
    ],
    [
      "Advanced — Fragment with original offset 185, MF=1, data 1480 B, 20-byte header meets smaller MTU 620. Give new data lengths, offsets and MF flags.",
      "600,600,280 data bytes; offsets 185,260,335, MF all 1. New limit=600 aligned to eight. Add offsets 0,75,150 to original 185. Even last subfragment sets MF because the original fragment indicated further datagram data."
    ]
  ],
  "cs-cn/ipv4/cidr-addressing": [
    [
      "Advanced — Subnet 172.16.7.199/27. Find network address, broadcast, usable hosts and whether 172.16.7.224 is local.",
      "172.16.7.192 network, .223 broadcast, 30 usable hosts; .224 not local. Block size 32, 199 belongs to aligned range 192–223. Addresses .193–.222 are conventional usable hosts."
    ],
    [
      "Advanced — Routing table 10.0.0.0/8→A,10.16.0.0/12→B,10.20.0.0/16→C,10.20.32.0/19→D,default→E. Find next hops for 10.20.63.1,10.20.64.1,10.31.2.7,11.0.0.1.",
      "D,C,B,E. /19 spans third octet 32–63, while /16 spans any third octet at second octet 20. 31 is within /12 second-octet 16–31. Longest matching prefix wins; default only for unmatched 11.x."
    ]
  ],
  "cs-cn/ipv4/nat": [
    [
      "Advanced — NAT maps TCP 10.0.0.1:5000→203.0.113.5:40001, 10.0.0.2:5000→203.0.113.5:40002 and UDP 10.0.0.3:5000→203.0.113.5:40001. Identify internal destinations of incoming TCP 40001, UDP 40001, TCP 40002.",
      "TCP→10.0.0.1:5000; UDP→10.0.0.3:5000; TCP→10.0.0.2:5000. Same public numeric port across different transport protocols is distinguishable by protocol; translator restores internal destination and updates affected checksums."
    ],
    [
      "Advanced — A NAT offers public ports 40000–40099 exclusively for distinct TCP source mappings, irrespective of destination. Hosts each maintain 8 simultaneous TCP flows with distinct internal source ports and no sharing. How many complete hosts fit? What if 13 request that capacity?",
      "12 complete hosts with 4 spare mappings. Inclusive port range has 100 values; floor(100/8)=12. For 13 hosts, 104 mappings required, so four cannot be allocated under this stated policy. Real NAT policies can reuse ports for distinct endpoints."
    ]
  ],
  "cs-cn/tcp/tcp-flow-control": [
    [
      "Advanced — TCP receiver advertises window 5000 B, cumulative ACK=2001 (next expected byte), sender has sent through byte 6100 inclusive. Congestion window 7000 B. Find amount of outstanding data and additionally sendable bytes.",
      "4100 outstanding, 900 additionally sendable. Unacknowledged bytes are 2001–6100 inclusive; effective window=min(5000,7000)=5000. Sendable=max(0,5000−4100)=900 bytes. Do not count next expected byte as acknowledged."
    ],
    [
      "Advanced — TCP data sequence starts 1001; segments span 1001–1500, 1501–2000, 2001–2500. Receiver has latter two but first missing, buffers out of order, no SYN/FIN. Give cumulative ACK values before and after first arrives.",
      "ACK 1001 before missing segment arrives, then 2501. The cumulative ACK names first not-yet-contiguous byte, even if later bytes are buffered. On receiving 1001–1500 all three ranges become contiguous. SACK may describe later ranges separately."
    ]
  ],
  "cs-cn/tcp/tcp-congestion-control": [
    [
      "Advanced — Textbook slow start doubles cwnd each RTT until ssthresh=8 MSS, then congestion avoidance increases by 1 MSS per RTT. Starting cwnd=1 MSS, list values after five successful RTTs and total MSS sent in those RTTs.",
      "2,4,8,9,10 after RTTs; 24 MSS sent (1+2+4+8+9). Congestion-avoidance step begins at threshold, and transmissions use cwnd at start of each RTT. Assume receiver window does not constrain it."
    ],
    [
      "Advanced — Textbook TCP model assumes timeout at cwnd=20 MSS sets ssthresh=10, cwnd=1; each RTT increases by min(2×cwnd,ssthresh) in slow start and +1 at threshold. Find cwnd after 5 successful recovery RTTs.",
      "11 MSS. After timeout values 1 initially, then 2,4,8,10,11 after five RTTs. The exercise explicitly caps doubling at threshold; real TCP operates per ACK and algorithm-specific loss recovery must not be inferred."
    ]
  ],
  "cs-cn/tcp/socket-api": [
    [
      "Advanced — One TCP server listens on port 8080. Clients 10.0.0.1:5000 and 10.0.0.2:5000 connect to server 10.0.0.5:8080 simultaneously. How many server sockets (include listening), and what distinguishes the established connections?",
      "3 server sockets: one listening descriptor plus two accepted connected descriptors. Each established socket is identified by protocol and local/remote addresses and ports; differing client IPs distinguish the equal source-port numbers. Listening socket stays available."
    ],
    [
      "Advanced — TCP client performs two send calls for 40 and 60 bytes; receiver reads with buffer size 70. Assuming 100 total bytes arrive without error, can it observe reads 70+30 or 10+60+30? Explain robust record handling.",
      "Both possible. TCP preserves ordered bytes but not application send-call boundaries; receiver may see partial or combined data. Define framing (fixed length, delimiter with escaping, or length prefix), accumulate across reads, and parse complete records only."
    ]
  ],
  "cs-cn/dns-http/dns": [
    [
      "Advanced — Stub-to-recursive RTT 20 ms. Recursive cache empty and iterative root, TLD, authoritative RTTs 30,40,50 ms; authoritative answers A record directly. Neglect all other delays. Total first lookup time, then cached repeat?",
      "140 ms first, 20 ms repeat. Sequential iterative resolution needs 30+40+50 ms within one stub roundtrip 20 ms. If complete response cached and unexpired, repeat incurs only stub-recursive RTT. DNS may be more complex in reality."
    ],
    [
      "Advanced — A record inserted into recursive cache at t=0, TTL 120 s. Authoritative record changes at t=50. Stub queries at t=90 and t=121; no prefetch; new record TTL 60. What responses and remaining TTLs?",
      "Old record with remaining TTL 30 at t=90; new record with TTL approximately 60 at t=121 after fresh lookup. Authority changes do not immediately invalidate an unexpired resolver cache. TTL countdown is measured from insertion, not last use."
    ]
  ],
  "cs-cn/dns-http/http": [
    [
      "Advanced — HTML plus 5 objects fetched after parsing HTML; RTT 30 ms, zero object transfer, no DNS/TLS. HTTP/1 nonpersistent sequential vs persistent sequential vs persistent with all five object requests pipelined once HTML arrives. Find times.",
      "360 ms, 210 ms, 90 ms. Nonpersistent 6×2 RTT. Persistent sequential one handshake plus six request RTTs=7 RTT. Pipeline handshake, HTML request, concurrent resource requests=3 RTT under stated no-transfer assumption."
    ],
    [
      "Advanced — HTTP/1 persistent sequential, one connection already established, RTT 40 ms, two app objects of 20 kB and 60 kB, link 8 Mb/s, no other overhead. Find completion time; compare fresh TCP connection.",
      "160 ms reused, 200 ms fresh. Use decimal kB: total bits 640000 /8e6=80 ms serialization; two request/response RTTs=80 ms. Add one RTT if TCP handshake required; do not assume connection setup per object."
    ]
  ]
};
for (const lesson of entries) {
  const practice = networkAdvanced[lesson.id];
  if (practice) lesson.chapters[0].practice.push(...practice);
}

const networkChapter = id => entries.find(l=>l.id==='cs-cn/'+id).chapters[0];
networkChapter('ipv4/ipv4-and-fragmentation').diagram=graph('Each fragment carries a distinct range of the original 4000-byte payload',
  [['orig','4000 B payload',160,35],['f1','1480 B',50,145],['f2','1480 B',160,145],['f3','1040 B',270,145]],
  [['orig','f1','Offset 0'],['orig','f2','Offset 185'],['orig','f3','Offset 370']],true);
networkChapter('ipv4/cidr-addressing').diagram=graph('Four independent /26 children of one /24',
  [['p','/24',160,25],['a','0–63',40,155],['b','64–127',120,155],['c','128–191',205,155],['d','192–255',290,155]],
  [['p','a'],['p','b'],['p','c'],['p','d']],true);
networkChapter('ipv4/nat').diagram=graph('NAT rewrites two private source ports to distinct public source ports',
  [['a','A:5000',40,50],['b','B:5000',40,150],['n','NAT',155,100],['s','Server',275,100]],
  [['a','n','private:5000'],['b','n','private:5000'],['n','s','public:40001/40002']],true);
})();
