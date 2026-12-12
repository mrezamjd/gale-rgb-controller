include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-gale-rgb
PKG_VERSION:=1.0.4
PKG_RELEASE:=1

PKG_LICENSE:=MIT
PKG_MAINTAINER:=Gale RGB

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-gale-rgb
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Gale RGB Controller
  DEPENDS:=+luci-base +rpcd +rpcd-mod-ucode
  PKGARCH:=all
endef

define Package/luci-app-gale-rgb/description
 LuCI RGB LED controller for Google WiFi (Gale).
endef

define Package/luci-app-gale-rgb/conffiles
endef

define Package/luci-app-gale-rgb/install
	$(INSTALL_DIR) $(1)/usr/share/luci/menu.d
	$(INSTALL_DATA) ./files/luci-app-gale-rgb.json $(1)/usr/share/luci/menu.d/
	$(INSTALL_DIR) $(1)/usr/share/rpcd/acl.d
	$(INSTALL_DATA) ./files/luci-app-gale-rgb-acl.json $(1)/usr/share/rpcd/acl.d/luci-app-gale-rgb.json
	$(INSTALL_DIR) $(1)/usr/share/rpcd/ucode
	$(INSTALL_DATA) ./files/gale_rgb.uc $(1)/usr/share/rpcd/ucode/
	$(INSTALL_DIR) $(1)/www/luci-static/resources/view
	$(INSTALL_DATA) ./files/gale_rgb.js $(1)/www/luci-static/resources/view/
endef

define Package/luci-app-gale-rgb/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/rpcd reload 2>/dev/null || /etc/init.d/rpcd restart
	/etc/init.d/uhttpd reload 2>/dev/null || true
}
exit 0
endef

define Package/luci-app-gale-rgb/prerm
#!/bin/sh
exit 0
endef

define Package/luci-app-gale-rgb/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/rpcd reload 2>/dev/null || /etc/init.d/rpcd restart
	/etc/init.d/uhttpd reload 2>/dev/null || true
}
exit 0
endef

$(eval $(call BuildPackage,luci-app-gale-rgb))
