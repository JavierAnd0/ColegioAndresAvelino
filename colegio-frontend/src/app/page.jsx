import MainLayout from '@/components/templates/MainLayout';
import HeroSection from '@/components/organisms/HeroSection';
import HomeEventsSection from '@/components/organisms/HomeEventsSection';
import HomeHonorSection from '@/components/organisms/HomeHonorSection';
import ImageCarousel from '@/components/organisms/ImageCarousel';
import HomeBlogSection from '@/components/organisms/HomeBlogSection';

export default function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <HomeEventsSection />
      <HomeHonorSection />
      {/* Solo aparece si hay fotos en el carrusel del panel */}
      <ImageCarousel />
      <HomeBlogSection />
    </MainLayout>
  );
}
