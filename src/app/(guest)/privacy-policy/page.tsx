import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chính sách bảo mật và dữ liệu cá nhân",
  description:
    "Thông tin về dữ liệu Diễm Hương Flowers thu thập, mục đích sử dụng, thời gian lưu giữ và cách gửi yêu cầu về quyền riêng tư.",
  alternates: { canonical: "/chinh-sach-bao-mat" },
};

const sections = [
  {
    title: "1. Dữ liệu chúng tôi thu thập",
    body: (
      <>
        <p>Khi bạn gửi yêu cầu tư vấn hoặc đặt hoa qua biểu mẫu, chúng tôi nhận các thông tin bạn nhập gồm:</p>
        <ul>
          <li>Họ tên và số điện thoại;</li>
          <li>Địa chỉ email nếu bạn cung cấp;</li>
          <li>Sản phẩm bạn quan tâm và nội dung lời nhắn.</li>
        </ul>
        <p>
          Khi bạn xem website, máy chủ có thể xử lý thông tin kỹ thuật của yêu cầu như địa chỉ IP,
          trình duyệt và đường dẫn được truy cập để vận hành, giới hạn gửi yêu cầu tự động và bảo vệ hệ thống.
          Nhật ký thao tác liên quan đến biểu mẫu có thể lưu tên, email, IP và thông tin trình duyệt.
        </p>
      </>
    ),
  },
  {
    title: "2. Mục đích sử dụng",
    body: (
      <>
        <p>Chúng tôi sử dụng dữ liệu để:</p>
        <ul>
          <li>Liên hệ tư vấn, xác nhận nhu cầu và hỗ trợ bạn về sản phẩm;</li>
          <li>Quản lý yêu cầu liên hệ và hoạt động bán hàng của cửa hàng;</li>
          <li>Giữ an toàn cho website, phát hiện lạm dụng và xử lý sự cố;</li>
          <li>Thực hiện nghĩa vụ hợp pháp khi có yêu cầu phù hợp từ cơ quan có thẩm quyền.</li>
        </ul>
        <p>Chúng tôi không dùng thông tin từ biểu mẫu để gửi quảng cáo định kỳ trong các chức năng hiện có của website.</p>
      </>
    ),
  },
  {
    title: "3. Cookie và công nghệ tương tự",
    body: (
      <p>
        Website hiện không cài công cụ phân tích hành vi hoặc cookie quảng cáo. Cookie phiên đăng nhập
        được dùng trong khu vực quản trị để xác thực nhân viên; cookie này không dùng để đăng nhập khách
        hàng. Các dịch vụ hạ tầng có thể xử lý log kỹ thuật cần thiết để cung cấp website.
      </p>
    ),
  },
  {
    title: "4. Chia sẻ và nhà cung cấp dịch vụ",
    body: (
      <>
        <p>Chúng tôi không bán dữ liệu cá nhân. Dữ liệu chỉ được chia sẻ trong phạm vi cần thiết:</p>
        <ul>
          <li>Với nhân sự được cửa hàng phân quyền để tiếp nhận và xử lý yêu cầu;</li>
          <li>Với nhà cung cấp lưu trữ cơ sở dữ liệu, máy chủ hoặc gửi email mà cửa hàng cấu hình;</li>
          <li>Khi cần để bảo vệ quyền, an toàn của người dùng hoặc tuân thủ quy định pháp luật.</li>
        </ul>
        <p>
          Ảnh sản phẩm do quản trị viên tải lên có thể được lưu tại Cloudinary nếu cửa hàng bật dịch vụ này.
          Khi bạn chọn gọi điện, Zalo, Facebook hoặc Messenger, việc sử dụng dịch vụ đó chịu chính sách
          riêng của nhà cung cấp tương ứng.
        </p>
      </>
    ),
  },
  {
    title: "5. Thời gian lưu giữ",
    body: (
      <p>
        Nhật ký thao tác được cấu hình tự xóa sau 30 ngày (thời hạn có thể được cửa hàng điều chỉnh).
        Yêu cầu liên hệ và hồ sơ giao dịch được lưu trong hệ thống để phục vụ chăm sóc khách hàng và
        quản lý bán hàng; hiện không có lịch tự xóa chung cho các hồ sơ này. Cửa hàng sẽ xóa hoặc ẩn
        dữ liệu khi không còn cần thiết, trừ phần cần giữ lại theo nghĩa vụ hợp pháp hoặc để giải quyết
        tranh chấp.
      </p>
    ),
  },
  {
    title: "6. Bảo vệ dữ liệu",
    body: (
      <p>
        Chúng tôi áp dụng các biện pháp phù hợp trong vận hành như giới hạn quyền truy cập khu vực quản trị,
        xác thực phiên đăng nhập và kiểm tra dữ liệu gửi lên máy chủ. Không có phương thức truyền hoặc lưu
        trữ trực tuyến nào bảo đảm an toàn tuyệt đối; vui lòng chỉ cung cấp thông tin cần thiết cho yêu cầu của bạn.
      </p>
    ),
  },
  {
    title: "7. Lựa chọn và yêu cầu của bạn",
    body: (
      <p>
        Bạn có thể liên hệ cửa hàng để hỏi về dữ liệu liên quan đến mình, đề nghị cập nhật hoặc xóa dữ liệu,
        hoặc rút lại yêu cầu tư vấn. Chúng tôi có thể cần xác minh danh tính trước khi xử lý và có thể giữ lại
        một số thông tin nếu pháp luật yêu cầu hoặc cần thiết để bảo vệ quyền lợi hợp pháp. Gửi yêu cầu tại{" "}
        <a className="font-medium text-rose-dark underline underline-offset-4" href="/contact">trang Liên hệ</a>.
      </p>
    ),
  },
  {
    title: "8. Cập nhật chính sách",
    body: (
      <p>
        Chúng tôi có thể cập nhật nội dung này khi cách vận hành hoặc dịch vụ của cửa hàng thay đổi.
        Phiên bản mới sẽ được đăng tại trang này cùng ngày cập nhật.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 border-b border-border pb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-rose-dark">
          Diễm Hương Flowers
        </p>
        <h1 className="font-serif text-3xl font-semibold leading-tight text-brown sm:text-4xl">
          Chính sách bảo mật và dữ liệu cá nhân
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Chính sách này giải thích những thông tin website tiếp nhận và cách cửa hàng sử dụng chúng khi bạn tìm hiểu hoặc liên hệ đặt hoa.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">Cập nhật lần cuối: 25/12/2026</p>
      </header>

      <div className="mb-8 rounded-2xl border border-rose/20 bg-rose-soft/50 p-5 text-sm leading-6 text-brown">
        Bạn không cần tạo tài khoản để xem sản phẩm. Chỉ gửi thông tin liên hệ khi bạn muốn cửa hàng phản hồi hoặc hỗ trợ.
      </div>

      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.title} className="space-y-3">
            <h2 className="font-serif text-xl font-semibold text-brown">{section.title}</h2>
            <div className="space-y-3 text-[15px] leading-7 text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
              {section.body}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
