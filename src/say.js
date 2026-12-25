// Mọi câu thuyết minh dùng trong app (để thu giọng sẵn)
export const SAY={
hello:['Chào Na! Mình là mèo Miu. Hôm nay mình cùng học đánh vần nhé!','Na ơi, Miu nhớ Na quá! Mình học bài mới nào!','Chào Na! Hôm nay Na muốn học gì nào?'],
good:['Đúng rồi! Na giỏi quá!','Chính xác!','Tuyệt vời!','Giỏi lắm!','Hoan hô Na!','Hay quá!','Na đọc giỏi thế!','Đúng rồi!'],
bad:['Chưa đúng rồi, Na thử lại nhé!','Gần đúng rồi, nghe lại nào!','Không sao đâu, thử lại nhé!','Na nghe kỹ lại nhé!'],
done:['Hoàn thành bài học rồi! Miu tặng Na ngôi sao này!','Na học giỏi quá! Miu tự hào về Na!'],
letter:'Hôm nay mình học âm mới. Na nhìn miệng Miu và nghe nhé.',vow:'Hôm nay mình học vần mới. Na nhìn và nghe Miu đánh vần nhé.',
tone:'Mình học thêm dấu thanh mới nhé. Đây là thanh',repeat:'Na đọc theo Miu nào!',
blend:'Bây giờ mình đánh vần nhé.',you:'Đến lượt Na!',words:'Na chạm vào từng tranh rồi đọc từ nhé.',nghe:'Na nghe và tìm tiếng có âm mới trong từng tranh nhé.',
write:'Mình tập viết nhé. Na đặt ngón tay vào chấm tròn rồi tô theo mũi tên.',writeok:'Nét chữ đẹp quá!',next:'Viết tiếp chữ này nhé.',
bubble:'Na bấm vào những quả bóng có',fish:'Miu đói bụng rồi! Na bắt con cá có',pic:'Na đọc từ rồi chọn đúng tranh nhé.',word:'Tranh này là từ nào nhỉ?',build:'Na ghép tiếng này nhé.',match:'Na nối từ với tranh cho đúng nhé.',order:'Na xếp các tiếng thành câu nhé.',tonegame:'Na chọn dấu thanh đúng cho tiếng này nhé.',memory:'Lật thẻ tìm cặp tranh và từ giống nhau nào!',rule:'Chọn chữ đúng để điền vào chỗ trống nhé.',hear:'Na nghe rồi chọn đúng tiếng nhé.',
sent:'Bây giờ mình luyện đọc câu nhé. Na nghe Miu đọc trước, rồi đọc lại.',rec:'Na bấm nút micro rồi đọc thật to nhé.',recplay:'Mình nghe lại giọng đọc của Na nào!',
review:'Mình ôn lại các âm và vần đã học nhé. Na chạm vào từng ô để nghe.',story:'Miu kể chuyện cho Na nghe nhé.',quiz:'Na trả lời câu hỏi nhé.',
read:'Mình cùng luyện đọc nhé. Na chạm vào từng tiếng để nghe.',lab:'Na chọn âm, vần và dấu thanh để ghép thành tiếng nhé.',alpha:'Na chạm vào chữ nào, Miu sẽ đọc chữ đó.',
egg:'Có quả trứng lạ kìa! Na gõ vào trứng xem chữ gì nở ra nhé.',train:'Tàu ghép tiếng sắp chạy! Na xếp lần lượt âm, vần và dấu thanh lên toa tàu nhé.',gift:'Na mở từng hộp quà rồi đánh vần cùng Miu nhé.',pots:'Trò đập niêu! Na nghe rồi đập đúng niêu nhé.',tug:'Miu thi kéo co với chuột nhắt! Na đọc từ, chọn đúng tranh để giúp Miu nhé.',tugwin:'Hoan hô! Phe mình thắng rồi!',river:'Na giúp Miu nhảy qua sông nhé. Chạm các hòn đá theo đúng thứ tự trong câu.',chest:'Tới kho báu rồi! Na mở rương xem có gì nào!',
 net:'Na tập tô các nét cơ bản nhé.',nucl:'Đây là các nguyên âm ghép có hai chữ cái, ba chữ cái và bốn chữ cái. Na chạm vào để nghe Miu đọc nhé.',cloze:'Na nghe câu này rồi chọn tiếng còn thiếu nhé.',before:'Trong truyện, việc nào xảy ra trước?',vans:'Đây là các vần. Na chạm vào vần nào, Miu sẽ đánh vần cho Na nghe.',
tones:'Tiếng Việt có sáu thanh. Na nghe nhé.',sticker:'Na được thêm một hình dán mới!',closet:'Na chọn đồ đẹp cho Miu nào!',need:'Na học thêm để có đủ sao nhé.',buy:'Oa, đẹp quá! Miu cảm ơn Na!',nolab:'Tiếng này không có trong tiếng Việt. Na thử ghép tiếng khác nhé.',weak:'Mình ôn lại những âm và vần Na còn hay nhầm nhé.',
tap:['Hì hì, buồn cười quá!','Meo meo! Na học cùng Miu nhé!','Miu thích nghe Na đọc bài lắm!'],
};
export const RULES=['Đứng trước e, ê, i thì viết là ca.','Đứng trước e, ê, i thì viết là gờ kép.','Đứng trước e, ê, i thì viết là ngờ kép.'];
export const NET=['nét ngang','nét sổ','nét xiên trái','nét xiên phải','nét móc xuôi','nét móc ngược','nét móc hai đầu','nét cong hở phải','nét cong hở trái','nét cong kín','nét khuyết trên','nét khuyết dưới'];
export const LETTERS=['a','ă','â','b','c','d','đ','e','ê','g','h','i','k','l','m','n','o','ô','ơ','p','q','r','s','t','u','ư','v','x','y'];
export const NUCL=['ia','iê','yê','ya','ua','uô','ưa','ươ'];
// nguyên âm ghép và vần xếp theo số chữ cái
export const NA2=['ai','ao','ay','âu','ây','au','eo','êu','iu','oi','ôi','ơi','ui','ưi','ưu','oa','oă','oe','uâ','uê','uơ','uy'];
export const NA3=['iêu','yêu','uôi','ươi','ươu','oai','oay','oao','oeo','uây','uya','uyê','uyu'];
export const NA4=['iêng','yêng','uông','ương','uyên','uyêt','oang','oăng','oanh','oach','uâng','uênh','uêch','uynh','uych'];
export const V2=['an','ăn','ân','on','ôn','ơn','en','ên','in','un','am','ăm','âm','om','ôm','ơm','em','êm','im','um','ac','ăc','âc','oc','ôc','uc','ưc','ec','at','ăt','ât','ot','ôt','ơt','et','êt','it','ut','ưt','ap','ăp','âp','op','ôp','ơp','ep','êp','ip','up'];
export const V3=['ang','ăng','âng','ong','ông','ung','ưng','eng','anh','ênh','inh','ach','êch','ich','iên','iêm','iêc','iêt','iêp','yên','yêm','yêt','uôn','uôm','uôc','uôt','ươn','ươm','ươc','ươt','ươp','oan','oăn','oat','oăt','oac','oăc','oam','oăm','oap','oen','oet','uân','uât','uyn','uyt'];
export const DIG=['ch','gh','gi','kh','ng','ngh','nh','ph','qu','th','tr'];
