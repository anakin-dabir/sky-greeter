import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { GoArrowUpRight } from "react-icons/go";
import { Link } from "react-router";
import { useGetApprovedPartnersQuery } from "@ui/api";
import { getAssetUrl } from "@ui/utils";

export default function PartnerCards({ titleKey }) {
  const { t } = useTranslation();
  const { data: response, isLoading } = useGetApprovedPartnersQuery();
  const partners = response?.data ?? [];

  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-16 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {titleKey && <h2 className="text-3xl lg:text-4xl font-bold text-black-main mb-12 text-center">{t(titleKey)}</h2>}

        <div className="relative w-full overflow-hidden">
          <div className="flex flex-wrap gap-6 justify-center content-center">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-full md:w-[calc(50%-1.5rem)] 2xl:w-[calc(33.333%-1.5rem)] h-[300px] bg-gray-100 rounded-2xl animate-pulse"
                  />
                ))
              : [...partners, { new: true }].map((item, i) =>
                  item?.new ? (
                    <Link
                      to="/CarServicePartner"
                      key={i}
                      className="w-full md:w-[calc(50%-1.5rem)] 2xl:w-[calc(33.333%-1.5rem)] h-[300px] bg-white rounded-2xl p-4 border border-gray-200
                              flex flex-col items-center justify-between text-center"
                    >
                      <div className="rounded-full my-auto border border-dashed p-4">
                        <Plus />
                      </div>
                    </Link>
                  ) : (
                    <motion.div
                      key={item._id}
                      className="w-full md:w-[calc(50%-1.5rem)] 2xl:w-[calc(33.333%-1.5rem)] h-[300px] bg-white rounded-2xl p-4 border border-gray-200
                              flex flex-col justify-end gap-10 text-center"
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                    >
                      <div className="h-16 flex items-center justify-center">
                        {item.company?.logoUrl ? (
                          <img
                            src={getAssetUrl(item.company.logoUrl)}
                            alt={item.company?.name}
                            className="h-full object-contain"
                          />
                        ) : (
                          <span className="text-xl font-bold text-secondary">{item.company?.name}</span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-secondary mb-2">{item.company?.name}</h3>
                        <p className="text-black-body text-xs leading-snug">{item.company?.description}</p>
                        {item.company?.website && (
                          <a
                            href={item.company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 rounded-full btn-secondary-dark flex items-center justify-center gap-2 text-sm mt-6"
                          >
                            {t("GroundTransportation.partners.visit")}
                            <GoArrowUpRight size={20} />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )
                )}
          </div>
        </div>
      </div>
    </section>
  );
}
