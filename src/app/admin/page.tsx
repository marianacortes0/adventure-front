"use client";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ProductForm } from "@/components/products/ProductForm";
import { PriceForm } from "@/components/products/PriceForm";
import { ProductRegistry } from "@/components/admin/ProductRegistry";
import { AuditLog } from "@/components/admin/AuditLog";
import { useAddProduct } from "@/hooks/useAddProduct";
import { useUpdatePrice } from "@/hooks/useUpdatePrice";
import { useProducts } from "@/hooks/useProducts";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyle } from "@/components/ui/Button";
import { IconPlus, IconTag, IconBolt, IconLogout } from "@/components/ui/icons";

export default function AdminPage() {
  const add = useAddProduct();
  const price = useUpdatePrice();
  const reg = useProducts();
  const { logout } = useAuth();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="GraphQL Admin Interface"
        eyebrow={
          <>
            <Badge variant="teal" mono dot>
              Protected_Mutation_Gateway
            </Badge>
            <Badge variant="amber" mono>
              JWT: Auth_Valid
            </Badge>
          </>
        }
        actions={
          <Button variant="danger" onClick={logout}>
            <IconLogout className="text-base" />
            Cerrar sesión
          </Button>
        }
      />

      {/* Métricas + acciones rápidas */}
      <div className="grid gap-4 lg:grid-cols-3">
        <StatCard
          label="Active_Queries"
          value="1,284"
          sub={<span className="text-leaf">▲ 12.4% vs. última hora</span>}
          tone="default"
          icon={<IconBolt />}
        />
        <StatCard
          label="Mutation_Errors"
          value="0.02%"
          sub="Estable dentro del umbral"
          tone="amber"
        />
        <Card className="flex flex-col p-5">
          <span className="eyebrow">Quick_Actions</span>
          <p className="mt-2 font-display text-lg font-bold text-ink">
            Mutate Schema
          </p>
          <div className="mt-auto space-y-2 pt-3">
            <a href="#create-product" className={`${buttonStyle.primary} w-full`}>
              <IconPlus className="text-base" />
              Create Product
            </a>
            <a href="#update-price" className={`${buttonStyle.outline} w-full`}>
              <IconTag className="text-base" />
              Update Pricing
            </a>
          </div>
        </Card>
      </div>

      <AuthGuard>
        <div className="space-y-6">
          <ProductRegistry
            products={reg.products}
            search={reg.search}
            onSearch={reg.setSearch}
            loading={reg.loading}
            error={reg.error}
          />

          <div className="grid gap-6 md:grid-cols-2">
            <Card id="create-product" className="scroll-mt-20 p-6">
              <ProductForm
                onSubmit={add.addProduct}
                loading={add.loading}
                error={add.error}
                created={add.created}
              />
            </Card>
            <Card id="update-price" className="scroll-mt-20 p-6">
              <PriceForm
                onSubmit={price.updatePrice}
                loading={price.loading}
                error={price.error}
                typedError={price.typedError}
                updated={price.updated}
              />
            </Card>
          </div>

          <AuditLog />
        </div>
      </AuthGuard>
    </div>
  );
}
